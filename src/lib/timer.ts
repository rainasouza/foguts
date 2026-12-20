/**
 * Lógica pura do pomodoro (sem React, sem Firebase).
 *
 * Ideia principal: NÃO contamos segundos com setInterval. Guardamos o horário
 * em que o ciclo termina (`endsAt`) e calculamos o tempo restante comparando
 * com o relógio. Assim o timer continua certo mesmo se o navegador/celular
 * pausar o app em segundo plano.
 */

export type Mode = 'focus' | 'shortBreak' | 'longBreak';

export const DURATIONS_MIN: Record<Mode, number> = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
};

/** A cada quantos focos concluídos vem uma pausa longa. */
export const FOCUS_PER_LONG_BREAK = 4;

export const MODE_LABEL: Record<Mode, string> = {
  focus: 'Foco',
  shortBreak: 'Pausa curta',
  longBreak: 'Pausa longa',
};

export type TimerState =
  | { status: 'idle'; mode: Mode }
  | { status: 'running'; mode: Mode; startedAt: number; endsAt: number }
  | { status: 'paused'; mode: Mode; startedAt: number; remainingMs: number };

export function durationMs(mode: Mode): number {
  return DURATIONS_MIN[mode] * 60_000;
}

export function start(mode: Mode, now: number): TimerState {
  return { status: 'running', mode, startedAt: now, endsAt: now + durationMs(mode) };
}

export function pause(state: TimerState, now: number): TimerState {
  if (state.status !== 'running') return state;
  return {
    status: 'paused',
    mode: state.mode,
    startedAt: state.startedAt,
    remainingMs: Math.max(0, state.endsAt - now),
  };
}

export function resume(state: TimerState, now: number): TimerState {
  if (state.status !== 'paused') return state;
  return {
    status: 'running',
    mode: state.mode,
    startedAt: state.startedAt,
    endsAt: now + state.remainingMs,
  };
}

export function remainingMs(state: TimerState, now: number): number {
  switch (state.status) {
    case 'idle':
      return durationMs(state.mode);
    case 'paused':
      return state.remainingMs;
    case 'running':
      return Math.max(0, state.endsAt - now);
  }
}

/** Quanto tempo de fato já passou no ciclo atual (desconta pausas). */
export function elapsedMs(state: TimerState, now: number): number {
  return durationMs(state.mode) - remainingMs(state, now);
}

export function nextMode(mode: Mode, focusCompletedSoFar: number): Mode {
  if (mode !== 'focus') return 'focus';
  return focusCompletedSoFar % FOCUS_PER_LONG_BREAK === 0 ? 'longBreak' : 'shortBreak';
}

/** 1500000 → "25:00" */
export function formatClock(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
