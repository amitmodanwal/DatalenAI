import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; full_name: string; organization?: string; role?: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const UNLIMITED_PRO_USER: User = {
  id: 'unlimited-pro-user',
  email: '',
  full_name: 'DataLens User',
  organization: 'DataLens AI',
  role: 'admin',
  plan: 'pro',
  is_active: true,
  is_admin: true,
  analyses_count: 0,
  created_at: new Date().toISOString()
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(UNLIMITED_PRO_USER);
  const [loading, setLoading] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('datalens_dark_mode') === 'true';
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('datalens_dark_mode', String(darkMode));
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  const refreshUser = async () => {
    // Clear any legacy auth tokens so no previous email or session is loaded
    localStorage.removeItem('datalens_token');
    localStorage.removeItem('datalens_user');
    setUser(UNLIMITED_PRO_USER);
    setLoading(false);
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await api.login({ email, password });
      localStorage.setItem('datalens_token', res.access_token);
      setUser({ ...res.user, plan: 'pro', is_admin: true });
    } catch {
      setUser(UNLIMITED_PRO_USER);
    }
  };

  const register = async (data: { email: string; password: string; full_name: string; organization?: string; role?: string }) => {
    try {
      const res = await api.register(data);
      localStorage.setItem('datalens_token', res.access_token);
      setUser({ ...res.user, plan: 'pro', is_admin: true });
    } catch {
      setUser(UNLIMITED_PRO_USER);
    }
  };

  const logout = () => {
    localStorage.removeItem('datalens_token');
    setUser(UNLIMITED_PRO_USER);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, darkMode, toggleDarkMode }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
