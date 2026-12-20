export type FocusSession = {
  id: string;
  startedAt: Date;
  durationSec: number;
  /** true = o ciclo chegou ao fim; false = foi encerrado antes. */
  completed: boolean;
};

/** Chave do dia no fuso do aparelho, ex.: "2026-12-20". */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Meia-noite de `daysAgo` dias atrás (0 = hoje). */
export function startOfDay(daysAgo: number, now = new Date()): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  d.setDate(d.getDate() - daysAgo);
  return d;
}

export type DayTotal = { key: string; date: Date; seconds: number; count: number };

/** Soma o tempo focado em cada um dos últimos `days` dias (do mais antigo para hoje). */
export function totalsByDay(sessions: FocusSession[], days: number, now = new Date()): DayTotal[] {
  const result: DayTotal[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = startOfDay(i, now);
    result.push({ key: dayKey(date), date, seconds: 0, count: 0 });
  }
  const byKey = new Map(result.map((d) => [d.key, d]));
  for (const s of sessions) {
    const day = byKey.get(dayKey(s.startedAt));
    if (day) {
      day.seconds += s.durationSec;
      if (s.completed) day.count += 1;
    }
  }
  return result;
}

/** 5400 → "1h 30min", 900 → "15min" */
export function formatDuration(seconds: number): string {
  const totalMin = Math.round(seconds / 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}min`;
}

const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

export function weekdayShort(date: Date): string {
  return WEEKDAYS[date.getDay()];
}

/** 14:05 */
export function formatTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function groupByDay(sessions: FocusSession[]): { key: string; date: Date; sessions: FocusSession[]; seconds: number }[] {
  const groups = new Map<string, { key: string; date: Date; sessions: FocusSession[]; seconds: number }>();
  for (const s of [...sessions].sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())) {
    const key = dayKey(s.startedAt);
    let g = groups.get(key);
    if (!g) {
      g = { key, date: new Date(s.startedAt.getFullYear(), s.startedAt.getMonth(), s.startedAt.getDate()), sessions: [], seconds: 0 };
      groups.set(key, g);
    }
    g.sessions.push(s);
    g.seconds += s.durationSec;
  }
  return [...groups.values()];
}

/**
 * Dias seguidos batendo a meta, contando de hoje para trás.
 * Se hoje ainda não bateu, começa a contar de ontem (o dia ainda não acabou).
 */
export function goalStreak(days: DayTotal[], goalSec: number): number {
  let i = days.length - 1;
  if (i >= 0 && days[i].seconds < goalSec) i--;
  let streak = 0;
  for (; i >= 0 && days[i].seconds >= goalSec; i--) streak++;
  return streak;
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** "Hoje", "Ontem" ou "qui, 17 dez" */
export function formatDayLabel(date: Date, now = new Date()): string {
  const key = dayKey(date);
  if (key === dayKey(now)) return 'Hoje';
  if (key === dayKey(startOfDay(1, now))) return 'Ontem';
  return `${weekdayShort(date)}, ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}
