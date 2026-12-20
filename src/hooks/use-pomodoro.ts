import { useCallback, useEffect, useRef, useState } from 'react';

import { notifyCycleEnd, requestAlertPermission } from '@/lib/alert';
import { loadJSON, saveJSON } from '@/lib/persist';
import { saveFocusSession } from '@/lib/sessions';
import * as T from '@/lib/timer';

/** Focos interrompidos com menos que isso não são salvos. */
const MIN_SAVED_FOCUS_SEC = 60;

type Persisted = { timer: T.TimerState; focusCount: number };

export function usePomodoro(uid: string | undefined) {
  const [saved] = useState(() => loadJSON<Persisted>());
  const [timer, setTimer] = useState<T.TimerState>(saved?.timer ?? { status: 'idle', mode: 'focus' });
  /** Quantos focos foram concluídos nesta sequência (decide a pausa longa). */
  const [focusCount, setFocusCount] = useState(saved?.focusCount ?? 0);
  const [now, setNow] = useState(() => Date.now());
  const [saveError, setSaveError] = useState<string | null>(null);
  const finishing = useRef(false);

  useEffect(() => {
    saveJSON({ timer, focusCount } satisfies Persisted);
  }, [timer, focusCount]);

  const recordFocus = useCallback(
    async (startedAt: number, endedAt: number, durationSec: number, completed: boolean) => {
      if (!uid) return;
      try {
        setSaveError(null);
        await saveFocusSession(uid, {
          startedAt: new Date(startedAt),
          endedAt: new Date(endedAt),
          durationSec,
          completed,
        });
      } catch {
        setSaveError('Não foi possível salvar este pomodoro.');
      }
    },
    [uid],
  );

  const finish = useCallback(() => {
    if (timer.status !== 'running' || finishing.current) return;
    finishing.current = true;

    let newCount = focusCount;
    if (timer.mode === 'focus') {
      newCount = focusCount + 1;
      setFocusCount(newCount);
      recordFocus(timer.startedAt, timer.endsAt, T.durationMs('focus') / 1000, true);
      notifyCycleEnd('Foco concluído 🌱', 'Sua planta cresceu. Hora de uma pausa.');
    } else {
      notifyCycleEnd('Pausa encerrada', 'Pronto para o próximo foco?');
    }
    setTimer({ status: 'idle', mode: T.nextMode(timer.mode, newCount) });
    finishing.current = false;
  }, [timer, focusCount, recordFocus]);

  // "Relógio" da tela: a cada 250 ms atualiza `now` (para redesenhar) e
  // confere se já passou de `endsAt`. O tempo real sempre vem de endsAt.
  useEffect(() => {
    if (timer.status !== 'running') return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= timer.endsAt) finish();
    }, 250);
    return () => clearInterval(id);
  }, [timer, finish]);

  const start = useCallback(() => {
    requestAlertPermission();
    const t = Date.now();
    setNow(t);
    setTimer((s) => (s.status === 'paused' ? T.resume(s, t) : T.start(s.mode, t)));
  }, []);

  const pause = useCallback(() => {
    const t = Date.now();
    setNow(t);
    setTimer((s) => T.pause(s, t));
  }, []);

  /** Encerra o ciclo antes do fim. Um foco com mais de 1 min é salvo como incompleto. */
  const stop = useCallback(() => {
    const t = Date.now();
    if (timer.status !== 'idle' && timer.mode === 'focus') {
      const sec = T.elapsedMs(timer, t) / 1000;
      if (sec >= MIN_SAVED_FOCUS_SEC) recordFocus(timer.startedAt, t, sec, false);
    }
    setTimer({ status: 'idle', mode: timer.mode });
  }, [timer, recordFocus]);

  const selectMode = useCallback((mode: T.Mode) => {
    setTimer((s) => (s.status === 'idle' ? { status: 'idle', mode } : s));
  }, []);

  const skip = useCallback(() => {
    setTimer({ status: 'idle', mode: 'focus' });
  }, []);

  return {
    timer,
    remainingMs: T.remainingMs(timer, now),
    progress: 1 - T.remainingMs(timer, now) / T.durationMs(timer.mode),
    focusCount,
    saveError,
    start,
    pause,
    stop,
    skip,
    selectMode,
  };
}
