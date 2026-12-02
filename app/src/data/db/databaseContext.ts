import { createContext, use } from 'react';
import type { SkilloraDatabase } from './skilloraDb';

export type DatabaseStatus = 'loading' | 'ready' | 'error';

export interface DatabaseContextValue {
  status: DatabaseStatus;
  db: SkilloraDatabase | null;
  error: string | null;
  retry: () => void;
}

export const DatabaseContext = createContext<DatabaseContextValue | null>(null);

export function useDatabase(): DatabaseContextValue {
  const context = use(DatabaseContext);
  if (!context) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return context;
}
