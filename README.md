# 🌱 Foguts

**Focus. Be productive. Grow.** Um pouco de progresso todo dia.

Pomodoro para focar e acompanhar seus tempos ao longo dos dias: a cada foco, uma muda cresce na tela.
**PWA** (site instalável no celular e no computador), feito com **Expo + React Native + TypeScript** e **Firebase**.

> 🎄 O Foguts nasceu como um presente de Natal para **Matheus Gutemberg**.

---

## 1. Configurar o Firebase (uma vez só)

1. Entre em https://console.firebase.google.com e clique em **Adicionar projeto** → nome `foguts` (o Google Analytics pode ficar desligado).
2. **Authentication** → *Vamos começar* → aba *Sign-in method* → ative **E-mail/senha**.
3. **Firestore Database** → *Criar banco de dados* → escolha a região `southamerica-east1` (São Paulo) → modo **produção**.
4. ⚙️ **Configurações do projeto** → *Seus apps* → ícone **`</>`** (web) → apelido `foguts-web` → registrar.
   Vai aparecer um `firebaseConfig` com `apiKey`, `authDomain` etc.
5. Na pasta do projeto, copie o modelo e cole os valores:
   ```bash
   cp .env.example .env
   ```
6. Publique as regras de segurança do banco:
   ```bash
   npx firebase-tools login
   npx firebase-tools use --add          # escolha o projeto foguts, apelido "default"
   npx firebase-tools deploy --only firestore:rules
   ```

## 2. Rodar no seu computador

```bash
npm install        # só na primeira vez
npm run web        # abre em http://localhost:8081
```

Salve qualquer arquivo e a tela atualiza sozinha.
Para ver no celular (mesma rede Wi-Fi): `npx expo start` e abra o endereço que aparecer no navegador do celular.

## 3. Publicar (Firebase Hosting, grátis)

```bash
npm run deploy
```

Isso gera o site em `dist/`, cria o service worker (offline) e publica em `https://<seu-projeto>.web.app`.
Mande esse link para quem quiser usar:
- **Android (Chrome):** menu ⋮ → *Instalar app*
- **iPhone (Safari):** Compartilhar → *Adicionar à Tela de Início*

---

## Como o código está organizado

```
src/
├─ app/                    ← TELAS. Cada arquivo vira uma rota (Expo Router)
│  ├─ _layout.tsx          ← envolve tudo; carrega a fonte; decide login × app
│  ├─ login.tsx            ← /login
│  └─ (app)/               ← telas de quem está logado (o "(app)" não aparece na URL)
│     ├─ _layout.tsx       ← barra de navegação inferior + dados compartilhados
│     ├─ index.tsx         ← /          Início: o timer e a muda que cresce
│     ├─ dados.tsx         ← /dados     hoje, gráfico da semana, resumo de 30 dias
│     ├─ metas.tsx         ← /metas     meta diária e dias cumpridos
│     ├─ historico.tsx     ← /historico sessões por dia
│     └─ perfil.tsx        ← /perfil    conta e configurações
├─ constants/theme.ts      ← IDENTIDADE VISUAL: cores, fonte, espaçamentos
├─ components/
│  ├─ sprout.tsx           ← a muda (SVG) que cresce com o foco
│  ├─ app-tabs(.web).tsx   ← barra de navegação (web e celular)
│  ├─ tabs-config.ts       ← as 5 abas
│  ├─ icons.tsx            ← ícones da barra
│  ├─ screen.tsx           ← esqueleto padrão das telas
│  └─ button.tsx, themed-*.tsx
├─ lib/                    ← LÓGICA sem tela
│  ├─ timer.ts, stats.ts   ← regras do pomodoro e cálculos (puro TypeScript)
│  ├─ firebase.ts          ← conexão com o Firebase
│  ├─ sessions.ts          ← salvar/ler pomodoros
│  ├─ profile.ts           ← meta diária
│  └─ alert(.web).ts, persist(.web).ts
├─ hooks/                  ← use-pomodoro, use-layout (responsivo), use-theme
└─ context/                ← auth (quem está logado), data (sessões + perfil)
```

## Identidade visual

- **Paleta:** musgo `#7B9268`, sálvia `#9CB687`, limão `#F2F098`, creme `#FBF9CA`. Para garantir a leitura, há dois tons derivados: pinho `#4E6243` nos botões e casca `#2F3A28` no texto.
- **Fonte:** Bricolage Grotesque, uma família só.
- **Elemento da marca:** a muda que cresce durante o foco e floresce no fim.
- **Responsivo:** barra de navegação sempre embaixo. A partir de 768px algumas telas usam duas colunas.

**Arquivos `.web.ts`:** quando existem `alert.ts` e `alert.web.ts`, o Expo usa o `.web` no navegador e o outro no celular. É assim que o mesmo app tem comportamentos diferentes por plataforma.

## Dados no Firestore

```
users/{uid}                 dailyGoalMin: number (meta diária)
users/{uid}/sessions/{id}
  startedAt    Timestamp
  endedAt      Timestamp
  durationSec  number   (segundos focados, sem contar pausas)
  completed    boolean  (false = encerrado antes do fim, só salvo se passou de 1 min)
```

## Comandos úteis

| Comando | O que faz |
|---|---|
| `npm run web` | roda em modo desenvolvimento |
| `npm run typecheck` | confere os tipos do TypeScript |
| `npm run lint` | procura problemas no código |
| `npm run build:web` | gera o site final em `dist/` |
| `npm run deploy` | gera e publica no Firebase Hosting |

## Ideias para as próximas versões

- Durações configuráveis (ex.: 50/10)
- Etiquetas por tarefa ("estudo", "trabalho") e total por etiqueta
- Sequência de dias seguidos focando 🔥
- Fase 2: app nativo com `expo-notifications` (alarme com o celular bloqueado)
