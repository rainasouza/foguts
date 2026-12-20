/**
 * Versão nativa: ainda não persiste (fase 2 → usar expo-sqlite/kv-store ou AsyncStorage).
 */
export function loadJSON<T>(_key?: string): T | null {
  return null;
}

export function saveJSON(_value: unknown, _key?: string) {}
