import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { authApi } from '@/features/auth/api/authApi.js';
import { resolveSupportedLanguage } from '@/features/auth/validations/authValidation.js';
import {
  clearActiveProfile,
  findActiveProfile,
  getAvailableProfileTypes,
  normalizeActiveProfiles,
  reconcileActiveProfile,
  saveActiveProfile,
} from '@/features/profiles/utils/activeProfileStorage.js';
import {
  ApiRequestError,
  shouldClearSessionOnAuthError,
} from '@/services/api/apiClient.js';
import { AuthContext } from './authContextValue.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [activeProfileId, setActiveProfileId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authNotice, setAuthNotice] = useState(null);
  const [language, setLanguage] = useState('fr');
  const activeProfileIdRef = useRef(null);

  const applyAuthenticatedUser = useCallback(
    (nextUser, preferredProfileId) => {
      const nextActiveProfileId = reconcileActiveProfile({
        userId: nextUser.id,
        profiles: nextUser.profils,
        preferredProfileId,
      });
      activeProfileIdRef.current = nextActiveProfileId;
      setUser(nextUser);
      setActiveProfileId(nextActiveProfileId);
      setLanguage(resolveSupportedLanguage(nextUser.codeLangue));
    },
    [],
  );

  const clearAuthenticatedSession = useCallback(() => {
    clearActiveProfile();
    activeProfileIdRef.current = null;
    setActiveProfileId(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      try {
        const response = await authApi.getMe();
        if (!active) return;
        applyAuthenticatedUser(response.user);
        setAuthNotice(null);
      } catch (error) {
        if (!active) return;
        if (shouldClearSessionOnAuthError(error)) {
          clearAuthenticatedSession();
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
  }, [applyAuthenticatedUser, clearAuthenticatedSession]);

  const handleSessionError = useCallback(
    (error) => {
      if (shouldClearSessionOnAuthError(error)) {
        clearAuthenticatedSession();
        if (error instanceof ApiRequestError) {
          setAuthNotice(error.message);
        }
        return true;
      }
      return false;
    },
    [clearAuthenticatedSession],
  );

  const register = useCallback(
    async (payload) => {
      const response = await authApi.register(payload);
      // Nouveau compte sans profil : efface tout profil résiduel d'un compte précédent
      applyAuthenticatedUser(response.user, null);
      setAuthNotice(null);
      return response.user;
    },
    [applyAuthenticatedUser],
  );

  const login = useCallback(
    async (payload) => {
      const response = await authApi.login(payload);
      // Conserve un profil valide stocké uniquement s'il appartient à ce même user.id
      applyAuthenticatedUser(response.user);
      setAuthNotice(null);
      return response.user;
    },
    [applyAuthenticatedUser],
  );

  const refreshUser = useCallback(
    async ({ selectProfileId } = {}) => {
      try {
        const response = await authApi.getMe();
        const preferredId =
          selectProfileId !== undefined
            ? selectProfileId
            : activeProfileIdRef.current;
        applyAuthenticatedUser(response.user, preferredId);
        setAuthNotice(null);
        return response.user;
      } catch (error) {
        handleSessionError(error);
        throw error;
      }
    },
    [applyAuthenticatedUser, handleSessionError],
  );

  const selectActiveProfile = useCallback(
    (profileId) => {
      if (!user) {
        return false;
      }
      const matched = findActiveProfile(user.profils, profileId);
      if (!matched) {
        return false;
      }
      saveActiveProfile({ userId: user.id, profileId: matched.id });
      activeProfileIdRef.current = matched.id;
      setActiveProfileId(matched.id);
      return true;
    },
    [user],
  );

  const clearWorkingProfile = useCallback(() => {
    clearActiveProfile();
    activeProfileIdRef.current = null;
    setActiveProfileId(null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      // Sur 403 « Origine non autorisée », on ne vide pas la session ni le profil actif
      if (
        error instanceof ApiRequestError &&
        error.forbiddenReason === 'origin'
      ) {
        throw error;
      }
      if (shouldClearSessionOnAuthError(error)) {
        clearAuthenticatedSession();
        setAuthNotice(error.message);
        return;
      }
      throw error;
    }
    clearAuthenticatedSession();
    setAuthNotice(null);
  }, [clearAuthenticatedSession]);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice(null);
  }, []);

  const profiles = useMemo(
    () => normalizeActiveProfiles(user?.profils),
    [user],
  );
  const activeProfile = useMemo(
    () => findActiveProfile(profiles, activeProfileId),
    [profiles, activeProfileId],
  );
  const availableProfileTypes = useMemo(
    () => getAvailableProfileTypes(profiles),
    [profiles],
  );
  const isSimpleUser = Boolean(user) && profiles.length === 0;
  const hasMultipleProfiles = profiles.length > 1;

  const value = useMemo(
    () => ({
      user,
      profiles,
      activeProfileId,
      activeProfile,
      isSimpleUser,
      hasMultipleProfiles,
      availableProfileTypes,
      isLoading,
      authNotice,
      language,
      register,
      login,
      logout,
      refreshUser,
      selectActiveProfile,
      clearWorkingProfile,
      handleSessionError,
      clearAuthNotice,
    }),
    [
      user,
      profiles,
      activeProfileId,
      activeProfile,
      isSimpleUser,
      hasMultipleProfiles,
      availableProfileTypes,
      isLoading,
      authNotice,
      language,
      register,
      login,
      logout,
      refreshUser,
      selectActiveProfile,
      clearWorkingProfile,
      handleSessionError,
      clearAuthNotice,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
