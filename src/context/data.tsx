// Escuta sessões e perfil no Firestore uma vez só; todas as abas leem daqui.
import { createContext, use, useEffect, useState, type PropsWithChildren } from 'react';

import { useAuth } from '@/context/auth';
import { DEFAULT_PROFILE, watchProfile, type Profile } from '@/lib/profile';
import { watchSessionsSince } from '@/lib/sessions';
import { startOfDay, type FocusSession } from '@/lib/stats';

export const HISTORY_DAYS = 30;

type DataValue = {
  /** null enquanto carrega */
  sessions: FocusSession[] | null;
  profile: Profile;
  error: string | null;
};

const DataContext = createContext<DataValue | null>(null);

export function DataProvider({ children }: PropsWithChildren) {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<FocusSession[] | null>(null);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const onError = () => setError('Não foi possível carregar seus dados. Verifique a conexão.');
    const stopSessions = watchSessionsSince(user.uid, startOfDay(HISTORY_DAYS - 1), setSessions, onError);
    const stopProfile = watchProfile(user.uid, setProfile, onError);
    return () => {
      stopSessions();
      stopProfile();
    };
  }, [user]);

  return <DataContext value={{ sessions, profile, error }}>{children}</DataContext>;
}

export function useData() {
  const ctx = use(DataContext);
  if (!ctx) throw new Error('useData precisa estar dentro de <DataProvider>');
  return ctx;
}
