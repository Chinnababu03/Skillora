import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  attachFirestoreWriteSync,
  clearLocalWorkspace,
  hydrateFromFirestore,
} from '../firebase/firestoreSync';
import { useAuth } from '../firebase/useAuth';
import { seedStarterWorkspaceIfEmpty } from '../seed/seedLoader';
import { DatabaseContext, type DatabaseContextValue, type DatabaseStatus } from './databaseContext';
import {
  initializeDatabase,
  SkilloraDatabase,
  type SkilloraDatabase as SkilloraDatabaseType,
} from './skilloraDb';

interface DatabaseProviderProps {
  children: ReactNode;
  /** Override the DB name — useful in tests to get a fresh isolated database per test suite. */
  dbName?: string;
  /** Skip starter workspace seeding — useful in tests for empty-state verification. */
  skipSeed?: boolean;
}

export function DatabaseProvider({ children, dbName, skipSeed = true }: DatabaseProviderProps) {
  const { user, loading: authLoading, configured } = useAuth();
  const [status, setStatus] = useState<DatabaseStatus>('loading');
  const [db, setDb] = useState<SkilloraDatabaseType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const cloudMode = configured && !dbName;
  const userId = user?.uid ?? null;

  useEffect(() => {
    if (cloudMode && authLoading) {
      return;
    }

    let cancelled = false;
    let detachSync: (() => void) | null = null;

    async function boot() {
      setStatus('loading');
      setError(null);
      const instance = new SkilloraDatabase(dbName ?? 'skillora-db');
      const result = await initializeDatabase(instance);
      if (cancelled) {
        return;
      }
      if (!result.ok) {
        setStatus('error');
        setError(result.error);
        return;
      }

      try {
        if (cloudMode) {
          if (!user) {
            await clearLocalWorkspace(result.db);
            if (!cancelled) {
              setDb(result.db);
              setStatus('ready');
            }
            return;
          }

          const hydrated = await hydrateFromFirestore(result.db, user);
          if (cancelled) return;
          if (!hydrated.ok) {
            setStatus('error');
            setError(hydrated.error);
            return;
          }
          detachSync = attachFirestoreWriteSync(result.db, user.uid);
        } else if (!skipSeed) {
          await seedStarterWorkspaceIfEmpty(result.db);
        }

        if (cancelled) {
          detachSync?.();
          return;
        }
        setDb(result.db);
        setStatus('ready');
      } catch (err) {
        detachSync?.();
        if (cancelled) {
          return;
        }
        setStatus('error');
        setError(err instanceof Error ? err.message : 'Failed to initialize workspace.');
      }
    }

    void boot();
    return () => {
      cancelled = true;
      detachSync?.();
    };
  }, [attempt, dbName, skipSeed, cloudMode, authLoading, userId, user]);

  const retry = useCallback(() => {
    setAttempt((n) => n + 1);
  }, []);

  const value = useMemo<DatabaseContextValue>(
    () => ({
      status,
      db,
      error,
      retry,
    }),
    [status, db, error, retry]
  );

  return <DatabaseContext value={value}>{children}</DatabaseContext>;
}
