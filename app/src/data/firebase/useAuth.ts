import type { User } from 'firebase/auth';
import { createContext, useContext } from 'react';

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  configured: boolean;
  signInWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerWithEmail: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: false,
  configured: false,
  signInWithEmail: async () => ({ ok: false, error: 'Firebase not configured.' }),
  registerWithEmail: async () => ({ ok: false, error: 'Firebase not configured.' }),
  signInWithGoogle: async () => ({ ok: false, error: 'Firebase not configured.' }),
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}
