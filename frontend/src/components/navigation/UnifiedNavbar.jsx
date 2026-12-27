import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import logoUrl from '@/assets/images/logo-agro.png';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { ApiRequestError } from '@/services/api/apiClient.js';
import { AuthenticatedNavbar } from './AuthenticatedNavbar.jsx';
import { PublicNavbar } from './PublicNavbar.jsx';
import { NAV_MODE, resolveNavMode } from './navigationState.js';

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7A1E] focus-visible:ring-offset-2';

function LoadingNavbar() {
  return (
    <header
      aria-busy="true"
      aria-label="Vérification de la session en cours"
      className="fixed inset-x-0 top-0 z-40 px-3 pt-2.5 sm:px-5 sm:pt-3"
    >
      <div className="mx-auto flex h-[64px] w-full max-w-[1440px] items-center justify-between gap-4 rounded-full border border-[#C6D8C7] bg-[#FBF9F2]/96 px-4 shadow-[0_10px_28px_-10px_rgba(11,77,34,0.24)] backdrop-blur-md sm:h-[68px] sm:px-6">
        <div className="flex shrink-0 items-center">
          <Link to="/" className={`inline-flex items-center rounded ${FOCUS}`}>
            <img
              src={logoUrl}
              alt="AGRO — Accueil"
              className="h-[40px] w-auto object-contain sm:h-[44px]"
            />
          </Link>
        </div>

        <div aria-hidden="true" className="hidden items-center gap-5 xl:flex">
          <span className="h-4 w-16 animate-pulse rounded-full bg-[#D2E4D4]" />
          <span className="h-4 w-20 animate-pulse rounded-full bg-[#E3DED0]" />
          <span className="h-4 w-24 animate-pulse rounded-full bg-[#E3DED0]" />
          <span className="h-4 w-24 animate-pulse rounded-full bg-[#E3DED0]" />
          <span className="h-4 w-20 animate-pulse rounded-full bg-[#E3DED0]" />
        </div>

        <div aria-hidden="true" className="flex items-center gap-2">
          <span className="hidden h-10 w-28 animate-pulse rounded-full border border-[#C6D8C7] bg-[#EEF6EE] xl:block" />
          <span className="hidden h-10 w-36 animate-pulse rounded-full bg-[#0B4D22]/25 xl:block" />
          <span className="h-11 w-11 animate-pulse rounded-full bg-[#0B4D22]/25 xl:hidden" />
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
