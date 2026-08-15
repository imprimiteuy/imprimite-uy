import { useState, useCallback, useEffect } from 'react';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  useEffect(() => {
    // Simular carga de sesión desde localStorage
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setAuthState({
          user,
          isLoading: false,
          isAuthenticated: true,
        });
      } catch {
        localStorage.removeItem('user');
        setAuthState({
          user: null,
          isLoading: false,
          isAuthenticated: false,
        });
      }
    } else {
      setAuthState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
      });
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setAuthState((prev) => ({ ...prev, isLoading: true }));

    // Simulación de llamada API
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Demo: cualquier email/password es válido
    const user: User = {
      id: crypto.randomUUID(),
      email,
      name: email.split('@')[0],
      savedDesigns: [],
    };

    localStorage.setItem('user', JSON.stringify(user));

    setAuthState({
      user,
      isLoading: false,
      isAuthenticated: true,
    });

    return user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('user');
    setAuthState({
      user: null,
      isLoading: false,
      isAuthenticated: false,
    });
  }, []);

  const updateSavedDesigns = useCallback((designIds: string[]) => {
    setAuthState((prev) => {
      if (!prev.user) return prev;

      const updatedUser: User = {
        ...prev.user,
        savedDesigns: designIds,
      };

      localStorage.setItem('user', JSON.stringify(updatedUser));

      return {
        ...prev,
        user: updatedUser,
      };
    });
  }, []);

  return {
    ...authState,
    login,
    logout,
    updateSavedDesigns,
  };
}
