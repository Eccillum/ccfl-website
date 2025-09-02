import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Amplify } from 'aws-amplify';
import awsExports from '../aws-exports';

type User = {
  username: string;
  roles: string[]; // e.g., ['commissioner']
};

type AuthContextType = {
  user: User | null;
  isCommissioner: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Configure Amplify if aws-exports is filled; this is safe even if placeholders
    try {
      Amplify.configure(awsExports as any);
    } catch (e) {
      // ignore in dev placeholder
    }
    // TODO: replace with Amplify Auth currentAuthenticatedUser when Cognito is configured
    const persisted = sessionStorage.getItem('mockUser');
    if (persisted) setUser(JSON.parse(persisted));
  }, []);

  const login = async (username: string, _password: string) => {
    // TODO: replace with Amplify Auth.signIn
    const mock: User = {
      username,
      roles: username.toLowerCase() === 'commish' ? ['commissioner'] : [],
    };
    setUser(mock);
    sessionStorage.setItem('mockUser', JSON.stringify(mock));
  };

  const logout = async () => {
    // TODO: replace with Amplify Auth.signOut
    setUser(null);
    sessionStorage.removeItem('mockUser');
  };

  const value = useMemo(
    () => ({ user, isCommissioner: !!user?.roles.includes('commissioner'), login, logout }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
