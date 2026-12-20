/** Preferências salvas em users/{uid}: dailyGoalMin = meta de minutos focados por dia. */
import { doc, onSnapshot, setDoc } from 'firebase/firestore';

import { db } from '@/lib/firebase';

export type Profile = { dailyGoalMin: number };

export const DEFAULT_PROFILE: Profile = { dailyGoalMin: 60 };
export const GOAL_OPTIONS_MIN = [25, 50, 75, 100, 150, 200];

function profileRef(uid: string) {
  if (!db) throw new Error('Firebase não configurado');
  return doc(db, 'users', uid);
}

export function watchProfile(uid: string, onChange: (p: Profile) => void, onError: (e: Error) => void) {
  return onSnapshot(
    profileRef(uid),
    (snap) => onChange({ ...DEFAULT_PROFILE, ...(snap.data() as Partial<Profile> | undefined) }),
    onError,
  );
}

export async function setDailyGoal(uid: string, minutes: number) {
  await setDoc(profileRef(uid), { dailyGoalMin: Math.round(minutes) }, { merge: true });
}
