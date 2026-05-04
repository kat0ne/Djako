import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User } from '../types';
import { authAPI } from '../services/api';

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (phone: string, code: string, name?: string) => Promise<{ is_new_user: boolean }>;
  logout: () => void;
  updateUser: (u: Partial<User>) => void;
}

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('djako_token');
    if (token) {
      authAPI.getMe()
        .then(({ user }) => setUser(user))
        .catch(() => localStorage.removeItem('djako_token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  async function login(phone: string, code: string, name?: string) {
    const data = await authAPI.verifyOTP(phone, code, name);
    localStorage.setItem('djako_token', data.token);
    setUser(data.user);
    return { is_new_user: data.is_new_user };
  }

  function logout() {
    localStorage.removeItem('djako_token');
    setUser(null);
  }

  function updateUser(updates: Partial<User>) {
    setUser(prev => prev ? { ...prev, ...updates } : null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth hors AuthProvider');
  return ctx;
}
