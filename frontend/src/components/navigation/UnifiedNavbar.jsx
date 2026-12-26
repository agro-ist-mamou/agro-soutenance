import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import logoUrl from '@/assets/images/logo-agro.png';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { ApiRequestError } from '@/services/api/apiClient.js';
import { AuthenticatedNavbar } from './AuthenticatedNavbar.jsx';
import { PublicNavbar } from './PublicNavbar.jsx';
import { NAV_MODE, resolveNavMode } from './navigationState.js';

function LoadingNavbar() {
  return (
    <header
      aria-busy="true"
      aria-label="Vérification de la session en cours"
      className="fixed inset-x-0 top-0 z-40 border-b border-[#E2E8F0] bg-white"
    >
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-6 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <Link
          to="/"
          className="flex shrink-0 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]/40 focus-visible:ring-offset-2"
        >
          <img
            src={logoUrl}
            alt="AGRO — Accueil"
            className="h-9 w-auto object-contain lg:h-10"
          />
        </Link>

        <div aria-hidden="true" className="hidden items-center gap-6 lg:flex">
          <span className="h-3.5 w-16 animate-pulse rounded bg-[#E2E8F0]/80" />
          <span className="h-3.5 w-20 animate-pulse rounded bg-[#E2E8F0]/80" />
          <span className="h-3.5 w-24 animate-pulse rounded bg-[#E2E8F0]/80" />
          <span className="h-3.5 w-24 animate-pulse rounded bg-[#E2E8F0]/80" />
        </div>

        <div aria-hidden="true" className="flex items-center gap-2.5">
          <span className="hidden h-10 w-24 animate-pulse rounded-lg bg-[#F1F5F9] sm:block" />
          <span className="h-10 w-28 animate-pulse rounded-lg bg-[#E2E8F0]/80" />
        </div>
      </div>
    </header>
  );
}

export function UnifiedNavbar() {
  const {
    user,
    profiles,
    activeProfile,
    hasMultipleProfiles,
    availableProfileTypes,
    isLoading,
    logout,
  } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(null);

  const mode = resolveNavMode({ isLoading, user, profiles });

  if (mode === NAV_MODE.LOADING) {
    return <LoadingNavbar />;
  }

  if (mode === NAV_MODE.PUBLIC) {
    return <PublicNavbar showPreviewNotes={false} />;
  }

  async function handleLogout() {
    setLogoutError(null);
    setIsLoggingOut(true);
    try {
      await logout();
      await navigate('/login', { replace: true });
    } catch (error) {
      if (error instanceof ApiRequestError) {
        setLogoutError(error.message);
      } else {
        setLogoutError(
          'Impossible de vous déconnecter pour le moment. Votre session reste active.',
        );
      }
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <AuthenticatedNavbar
      showPreviewNotes={false}
      authState={{
        mode,
        user,
        profiles,
        activeProfile,
        hasMultipleProfiles,
        availableProfileTypes,
        isLoggingOut,
        logoutError,
        onLogout: handleLogout,
        onClearLogoutError: () => setLogoutError(null),
      }}
    />
  );
}
