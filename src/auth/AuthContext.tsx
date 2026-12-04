import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { getApprovedUser, type Role } from '../lib/store/collections';

type User = { uid: string; displayName: string | null; email: string | null; photoURL: string | null };

type AuthContextType = {
  user: User | null;
  /** True once Firebase has reported the initial auth state. */
  ready: boolean;
  /** False when VITE_FIREBASE_* values are missing; sign-in is disabled. */
  configured: boolean;
  role: Role | null;
  isMember: boolean;
  isCommissioner: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  /** Firebase ID token for authenticating calls to protected backends. */
  getIdToken: () => Promise<string | null>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Bootstrap commissioners (env allowlist) work before any Firestore records exist.
const bootstrapCommissioners = (import.meta.env.VITE_COMMISSIONERS ?? '')
  .split(',')
  .map(s => s.trim().toLowerCase())
  .filter(Boolean);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [ready, setReady] = useState(!auth);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, async fbUser => {
      if (!fbUser) {
        setUser(null);
        setRole(null);
        setReady(true);
        return;
      }
      setUser({
        uid: fbUser.uid,
        displayName: fbUser.displayName,
        email: fbUser.email,
        photoURL: fbUser.photoURL,
      });
      try {
        const approved = fbUser.email ? await getApprovedUser(fbUser.email) : null;
        setRole(approved?.role ?? null);
      } catch {
        setRole(null); // rules not deployed yet, or offline: fall back to the env allowlist
      }
      setReady(true);
    });
  }, []);

  const login = useCallback(async () => {
    if (!auth) throw new Error('Sign-in is unavailable: Firebase is not configured.');
    await signInWithPopup(auth, googleProvider);
  }, []);

  const logout = useCallback(async () => {
    if (auth) await signOut(auth);
  }, []);

  const getIdToken = useCallback(async () => (auth?.currentUser ? auth.currentUser.getIdToken() : null), []);

  const value = useMemo<AuthContextType>(() => {
    const email = user?.email?.toLowerCase();
    const isCommissioner = role === 'commissioner' || (!!email && bootstrapCommissioners.includes(email));
    return {
      user,
      ready,
      configured: isFirebaseConfigured,
      role: isCommissioner ? 'commissioner' : role,
      isMember: isCommissioner || role !== null,
      isCommissioner,
      login,
      logout,
      getIdToken,
    };
  }, [user, role, ready, login, logout, getIdToken]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
