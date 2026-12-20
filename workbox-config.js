// Configuração do Workbox: gera o service worker (dist/sw.js) que guarda
// os arquivos do app no aparelho para ele abrir rápido e funcionar offline.
// Rodado automaticamente por `npm run build:web`.
module.exports = {
  globDirectory: 'dist/',
  globPatterns: ['**/*.{js,html,css,ttf,ico,png,json}'],
  swDest: 'dist/sw.js',
  // Single Page App: qualquer rota (/historico, /login) abre o index.html offline.
  navigateFallback: '/index.html',
  // Ao publicar uma versão nova, ela assume logo em vez de esperar fechar todas as abas.
  skipWaiting: true,
  clientsClaim: true,
  maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
};
