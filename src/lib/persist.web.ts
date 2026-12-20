/**
 * Guarda o estado do timer no navegador, para um pomodoro em andamento
 * sobreviver se a página for recarregada ou o PWA for fechado.
 */
const KEY = 'foguts:timer';

export function loadJSON<T>(key = KEY): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function saveJSON(value: unknown, key = KEY) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // armazenamento cheio ou bloqueado: ignora
  }
}
