import type { IconName } from '@/components/icons';

export const TABS: { name: string; href: '/' | '/dados' | '/metas' | '/historico' | '/perfil'; label: string; icon: IconName }[] = [
  { name: 'index', href: '/', label: 'Início', icon: 'home' },
  { name: 'dados', href: '/dados', label: 'Dados', icon: 'data' },
  { name: 'metas', href: '/metas', label: 'Metas', icon: 'goals' },
  { name: 'historico', href: '/historico', label: 'Histórico', icon: 'history' },
  { name: 'perfil', href: '/perfil', label: 'Perfil', icon: 'profile' },
];
