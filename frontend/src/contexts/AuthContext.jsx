import { useCallback, useEffect, useMemo, useState } from 'react';
import { authApi } from '@/features/auth/api/authApi.js';
import { resolveSupportedLanguage } from '@/features/auth/validations/authValidation.js';
import {
  ApiRequestError,
  shouldClearSessionOnAuthError,
} from '@/services/api/apiClient.js';
import { AuthContext } from './authContextValue.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authNotice, setAuthNotice] = useState(null);
  const [language, setLanguage] = useState('fr');

  useEffect(() => {
    let active = true;

    async function loadSession() {
      try {
        const response = await authApi.getMe();
        if (!active) return;
        setUser(response.user);
        setLanguage(resolveSupportedLanguage(response.user.codeLangue));
        setAuthNotice(null);
      } catch (error) {
        if (!active) return;
        if (shouldClearSessionOnAuthError(error)) {
          setUser(null);
        }
        if (error instanceof ApiRequestError) {
          if (error.statusCode === 401) {
            // 401 au chargement initial : simple état non connecté (aucune bannière)
            setAuthNotice(null);
          } else if (error.statusCode === 403) {
            // 403 suspendu/banni ou origine refusée : affiche le message sans effacer
            // la session si forbiddenReason === 'origin' (voir shouldClearSessionOnAuthError)
            setAuthNotice(error.message);
          }
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadSession();

    return () => {
      active = false;
    };
  }, []);

  const handleSessionError = useCallback((error) => {
    if (shouldClearSessionOnAuthError(error)) {
      setUser(null);
      if (error instanceof ApiRequestError) {
        setAuthNotice(error.message);
      }
      return true;
    }
    return false;
  }, []);

  const register = useCallback(async (payload) => {
    const response = await authApi.register(payload);
    setUser(response.user);
    setLanguage(resolveSupportedLanguage(response.user.codeLangue));
    setAuthNotice(null);
    return response.user;
  }, []);

  const login = useCallback(async (payload) => {
    const response = await authApi.login(payload);
    setUser(response.user);
    setLanguage(resolveSupportedLanguage(response.user.codeLangue));
    setAuthNotice(null);
    return response.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      // Sur 403 « Origine non autorisée », on ne vide pas la session en mémoire
      if (error instanceof ApiRequestError && error.forbiddenReason === 'origin') {
        throw error;
      }
      if (shouldClearSessionOnAuthError(error)) {
        setUser(null);
        setAuthNotice(error.message);
        return;
      }
      throw error;
    }
    setUser(null);
    setAuthNotice(null);
  }, []);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      authNotice,
      language,
      register,
      login,
      logout,
      handleSessionError,
      clearAuthNotice,
    }),
    [
      user,
      isLoading,
      authNotice,
      language,
      register,
      login,
      logout,
      handleSessionError,
      clearAuthNotice,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
