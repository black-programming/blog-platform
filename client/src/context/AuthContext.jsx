import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './auth-context';
import {
  executeRefreshToken,
  setAccessToken,
  setOnUnauthorized,
} from '@/services/api';
import { authService } from '@/services/authService';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearAuth = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const data = await executeRefreshToken();
      if (data?.user && data?.accessToken) {
        setUser(data.user);
        return data.user;
      }
      clearAuth();
      return null;
    } catch {
      clearAuth();
      return null;
    }
  }, [clearAuth]);

  // Restore session securely via HttpOnly refresh cookie on initial app mount
  useEffect(() => {
    setOnUnauthorized(clearAuth);
    let mounted = true;

    (async () => {
      try {
        const data = await executeRefreshToken();
        if (mounted && data?.user) {
          setUser(data.user);
        }
      } catch {
        if (mounted) {
          clearAuth();
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
      setOnUnauthorized(null);
    };
  }, [clearAuth]);

  const login = useCallback(async (credentials) => {
    const res = await authService.login(credentials);
    setAccessToken(res.data?.accessToken);
    setUser(res.data?.user || null);
    return res;
  }, []);

  const register = useCallback(async (payload) => {
    return authService.register(payload);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  const logoutAll = useCallback(async () => {
    try {
      await authService.logoutAll();
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  const updateUser = useCallback((partial) => {
    setUser((prev) => (prev ? { ...prev, ...partial } : prev));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
        logoutAll,
        refreshSession,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
