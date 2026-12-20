/**
 * Leitura e gravação dos pomodoros no Firestore.
 *
 * Estrutura no banco:
 *   users/{uid}/sessions/{id}
 *     startedAt:   Timestamp  — quando o foco começou
 *     endedAt:     Timestamp  — quando terminou
 *     durationSec: number     — segundos realmente focados (sem pausas)
 *     completed:   boolean    — chegou ao fim do ciclo?
 */
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
  where,
} from 'firebase/firestore';

import { db } from '@/lib/firebase';
import type { FocusSession } from '@/lib/stats';

function sessionsRef(uid: string) {
  if (!db) throw new Error('Firebase não configurado');
  return collection(db, 'users', uid, 'sessions');
}

export async function saveFocusSession(
  uid: string,
  data: { startedAt: Date; endedAt: Date; durationSec: number; completed: boolean },
) {
  await addDoc(sessionsRef(uid), {
    startedAt: Timestamp.fromDate(data.startedAt),
    endedAt: Timestamp.fromDate(data.endedAt),
    durationSec: Math.round(data.durationSec),
    completed: data.completed,
  });
}

export function watchSessionsSince(
  uid: string,
  since: Date,
  onChange: (sessions: FocusSession[]) => void,
  onError: (error: Error) => void,
) {
  const q = query(
    sessionsRef(uid),
    where('startedAt', '>=', Timestamp.fromDate(since)),
    orderBy('startedAt', 'desc'),
  );
  return onSnapshot(
    q,
    (snap) =>
      onChange(
        snap.docs.map((doc) => {
          const d = doc.data();
          return {
            id: doc.id,
            startedAt: (d.startedAt as Timestamp).toDate(),
            durationSec: d.durationSec as number,
            completed: d.completed as boolean,
          };
        }),
      ),
    onError,
  );
}
