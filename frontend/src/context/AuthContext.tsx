import React, { createContext, useContext, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, name: string) => Promise<void>;
  logout: () => void;
  isAuthModalOpen: boolean;
  authMode: 'login' | 'register';
  openAuthModal: (mode?: 'login' | 'register') => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('luna_auth_token'));
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  useEffect(() => {
    let active = true;
    async function loadUser() {
      if (token) {
        try {
          const u = await api.getMe();
          if (!active) return;
          setUser(u);
          localStorage.setItem('luna_auth_user', JSON.stringify(u));
        } catch (err) {
          if (!active) return;
          const status =
            err && typeof err === 'object' && 'status' in err
              ? Number((err as { status?: unknown }).status)
              : undefined;
          // Clear token only when the server explicitly rejects credentials (401/403),
          // never wipe a valid session on a transient cold-start timeout.
          if (status === 401 || status === 403) {
            localStorage.removeItem('luna_auth_token');
            localStorage.removeItem('luna_auth_user');
            setToken(null);
            setUser(null);
          } else {
            console.warn('Auth profile check deferred due to transient connectivity:', err);
          }
        }
      }
      if (active) setIsLoading(false);
    }
    loadUser();
    return () => {
      active = false;
    };
  }, [token]);

  const login = async (email: string, pass: string) => {
    const res = await api.login(email, pass);
    localStorage.setItem('luna_auth_token', res.access_token);
    localStorage.setItem('luna_auth_user', JSON.stringify(res.user));
    setToken(res.access_token);
    setUser(res.user);
    setIsAuthModalOpen(false);
    queryClient.invalidateQueries();
  };

  const register = async (email: string, pass: string, name: string) => {
    const res = await api.register(email, pass, name);
    localStorage.setItem('luna_auth_token', res.access_token);
    localStorage.setItem('luna_auth_user', JSON.stringify(res.user));
    setToken(res.access_token);
    setUser(res.user);
    setIsAuthModalOpen(false);
    queryClient.invalidateQueries();
  };

  const logout = () => {
    localStorage.removeItem('luna_auth_token');
    localStorage.removeItem('luna_auth_user');
    setToken(null);
    setUser(null);
    queryClient.invalidateQueries();
  };

  const openAuthModal = (mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        logout,
        isAuthModalOpen,
        authMode,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
