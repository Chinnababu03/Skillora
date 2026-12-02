import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { auth, isFirebaseConfigured } from './firebaseConfig';
import { AuthContext, type AuthContextValue } from './useAuth';
import type { User } from 'firebase/auth';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      configured: isFirebaseConfigured,
      async signInWithEmail(email, password) {
        if (!auth) return { ok: false, error: 'Firebase is not configured in .env yet.' };
        try {
          await signInWithEmailAndPassword(auth, email, password);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : 'Sign-in failed.' };
        }
      },
      async registerWithEmail(name, email, password) {
        if (!auth) return { ok: false, error: 'Firebase is not configured in .env yet.' };
        try {
          const cred = await createUserWithEmailAndPassword(auth, email, password);
          if (name.trim()) {
            await updateProfile(cred.user, { displayName: name.trim() });
          }
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : 'Registration failed.' };
        }
      },
      async signInWithGoogle() {
        if (!auth) return { ok: false, error: 'Firebase is not configured in .env yet.' };
        try {
          await signInWithPopup(auth, new GoogleAuthProvider());
          return { ok: true };
        } catch (err) {
          return {
            ok: false,
            error: err instanceof Error ? err.message : 'Google sign-in failed.',
          };
        }
      },
      async signOut() {
        if (!auth) return;
        await firebaseSignOut(auth);
      },
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
