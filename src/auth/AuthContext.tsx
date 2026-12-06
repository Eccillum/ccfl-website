import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import type { FlagKey, Flags } from '../features/flags';
import { getApprovedUser, getUserFlags, setUserFlag, type Role, type TeamLink } from '../lib/store/collections';

type User = { uid: string; displayName: string | null; email: string | null; photoURL: string | null };

type AuthContextType = {
  user: User | null;
  /** True once Firebase has reported the initial auth state. */
  ready: boolean;
  /** False when VITE_FIREBASE_* values are missing; sign-in is disabled. */
  configured: boolean;
  role: Role | null;
  isMember: boolean;
  /** The Sleeper team the commissioner linked to this account, if any. Managers see Contracts when this is set. */
  team: TeamLink | null;
  isCommissioner: boolean;
  /** True only for a signed-in commissioner who has switched this flag on for their own account. */
  hasFlag: (key: FlagKey) => boolean;
  setFlag: (key: FlagKey, on: boolean) => Promise<void>;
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
  const [team, setTeam] = useState<TeamLink | null>(null);
  const [flags, setFlags] = useState<Flags>({});
  const [testerFlags, setTesterFlags] = useState<Flags>({});
  const [ready, setReady] = useState(!auth);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, async fbUser => {
      if (!fbUser) {
        setUser(null);
        setRole(null);
        setTeam(null);
        setFlags({});
        setTesterFlags({});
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
        setTesterFlags((approved?.flags ?? {}) as Flags);
        setTeam(approved?.sleeperUserId && approved.rosterId !== undefined ? { sleeperUserId: approved.sleeperUserId, sleeperUsername: approved.sleeperUsername, rosterId: approved.rosterId } : null);
      } catch {
        setRole(null);
        setTeam(null); // rules not deployed yet, or offline: fall back to the env allowlist
      }
      try {
        setFlags(fbUser.email ? ((await getUserFlags(fbUser.email)) as Flags) : {});
      } catch {
        setFlags({}); // no preferences yet, or rules not deployed: every flag stays off
      }
      setReady(true);
    });
  }, []);

  const login = useCallback(async () => {
    if (!auth) throw new Error('Sign-in is unavailable: Firebase is not configured.');
    await signInWithPopup(auth, googleProvider);
  }, []);

  const setFlag = useCallback(
    async (key: FlagKey, on: boolean) => {
      if (!user?.email) throw new Error('Sign in to change flags.');
      await setUserFlag(user.email, key, on);
      setFlags(f => ({ ...f, [key]: on }));
    },
    [user?.email],
  );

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
      team,
      isCommissioner,
      // Either the commissioner's own Labs switch, or a flag the commissioner turned on for this account (Admin > Testers).
      hasFlag: (key: FlagKey) => (isCommissioner && flags[key] === true) || testerFlags[key] === true,
      setFlag,
      login,
      logout,
      getIdToken,
    };
  }, [user, role, team, flags, testerFlags, ready, login, logout, setFlag, getIdToken]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
