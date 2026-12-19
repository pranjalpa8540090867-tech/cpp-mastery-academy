import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { UserProfile } from '../../shared/types';
import { api, setStoredToken } from '../lib/api';
import { useTheme } from './ThemeContext';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (data: {
    email: string;
    password: string;
    displayName: string;
    experienceLevel?: UserProfile['experienceLevel'];
    dailyGoal?: number;
  }) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<UserProfile, 'displayName' | 'experienceLevel' | 'dailyGoal' | 'theme' | 'preferredStd' | 'onboardingCompleted'>>) => Promise<UserProfile>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const { setTheme } = useTheme();

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get<{ user: UserProfile }>('/api/auth/me');
      setUser(res.user);
      if (res.user.theme) setTheme(res.user.theme);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [setTheme]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const res = await api.post<{ user: UserProfile; token: string }>('/api/auth/login', {
      email,
      password,
    });
    setStoredToken(res.token);
    setUser(res.user);
    if (res.user.theme) setTheme(res.user.theme);
    return res.user;
  };

  const register = async (data: {
    email: string;
    password: string;
    displayName: string;
    experienceLevel?: UserProfile['experienceLevel'];
    dailyGoal?: number;
  }) => {
    const res = await api.post<{ user: UserProfile; token: string }>('/api/auth/register', data);
    setStoredToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = async () => {
    try {
      await api.post('/api/auth/logout');
    } catch {
      // ignore
    }
    setStoredToken(null);
    setUser(null);
  };

  const updateProfile = async (
    patch: Partial<Pick<UserProfile, 'displayName' | 'experienceLevel' | 'dailyGoal' | 'theme' | 'preferredStd' | 'onboardingCompleted'>>
  ) => {
    const res = await api.patch<{ user: UserProfile }>('/api/auth/profile', patch);
    setUser(res.user);
    if (res.user.theme) setTheme(res.user.theme);
    return res.user;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
