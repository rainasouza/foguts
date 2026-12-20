/**
 * Identidade visual do Foguts — minimalista, natural e acolhedora.
 *
 * Paleta da marca (colorhunt.co/palette/7b92689cb687f2f098fbf9ca):
 *   musgo  #7B9268 · sálvia #9CB687 · limão #F2F098 · creme #FBF9CA
 * Derivados (só para garantir contraste de leitura):
 *   pinho  #4E6243 — botões principais (6.2:1 sobre o creme)
 *   casca  #2F3A28 — texto (11:1 sobre o creme)
 */

import '@/global.css';

export const Brand = {
  moss: '#7B9268',
  sage: '#9CB687',
  lemon: '#F2F098',
  cream: '#FBF9CA',
  pine: '#4E6243',
  bark: '#2F3A28',
} as const;

export const Colors = {
  light: {
    text: Brand.bark,
    textSecondary: '#5E6B55',
    background: Brand.cream,
    backgroundElement: '#F1EFBD',
    backgroundSelected: '#E6E4AE',
    /** fundo do botão principal e do texto sobre ele */
    primary: Brand.pine,
    onPrimary: Brand.cream,
    /** a planta, a barra de hoje */
    plant: Brand.moss,
    /** pausas, dias anteriores */
    rest: Brand.sage,
    /** luz: destaque de "hoje", a flor */
    highlight: Brand.lemon,
    soil: '#D9D6A0',
    flower: Brand.lemon,
    danger: '#A33B2B',
  },
  dark: {
    text: '#F4F2D0',
    textSecondary: '#A9B59C',
    background: '#1C2218',
    backgroundElement: '#262E20',
    backgroundSelected: '#313B29',
    primary: Brand.sage,
    onPrimary: '#1C2218',
    plant: Brand.sage,
    rest: '#6F8460',
    highlight: '#3A4127',
    soil: '#3A4430',
    flower: Brand.lemon,
    danger: '#F0A08F',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/**
 * Uma família só: Bricolage Grotesque.
 * No React Native cada peso é um arquivo de fonte, por isso usamos o nome
 * de cada peso em vez de `fontWeight`. Carregadas em src/app/_layout.tsx.
 */
export const Fonts = {
  regular: 'BricolageGrotesque_400Regular',
  medium: 'BricolageGrotesque_500Medium',
  semibold: 'BricolageGrotesque_600SemiBold',
  bold: 'BricolageGrotesque_700Bold',
  extrabold: 'BricolageGrotesque_800ExtraBold',
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  /** campos e linhas de lista */
  small: 12,
  /** blocos de conteúdo */
  large: 24,
  /** botões e seletores */
  pill: 999,
} as const;

export const MaxContentWidth = 640;
