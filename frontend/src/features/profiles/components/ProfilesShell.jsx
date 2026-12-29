import { ArrowLeft, LogOut } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import fieldReferenceBg from '@/assets/images/field-reference-bg.jpg';
import { UnifiedNavbar } from '@/components/navigation/UnifiedNavbar.jsx';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { ApiRequestError } from '@/services/api/apiClient.js';

export function ProfilesShell({
  stepLabel = null,
  stepPercent = null,
  backTo = '/compte',
  backLabel = 'Mon compte',
  children,
}) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(null);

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
        setLogoutError('Impossible de vous déconnecter pour le moment.');
      }
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F3EFE2] pb-[calc(76px+env(safe-area-inset-bottom))] text-[#16261B] xl:pb-0">
      <UnifiedNavbar />

      {/* Contenu principal avec fond agricole lumineux harmonisé */}
      <div className="relative flex-1 overflow-x-clip pt-[86px] sm:pt-[94px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px] sm:h-[500px]"
        >
          <img
            src={fieldReferenceBg}
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(2,61,37,0.78) 0%, rgba(6,75,46,0.66) 52%, rgba(6,75,46,0.32) 74%, rgba(243,239,226,0.88) 90%, rgba(243,239,226,1) 100%)',
            }}
          />
        </div>

        <main className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-12 pt-5 sm:px-6 sm:pb-16 sm:pt-7 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/40 bg-[#F7F8F1]/92 px-4 py-2.5 shadow-[0_12px_28px_-14px_rgba(2,61,37,0.28)] backdrop-blur-md">
            <div className="flex min-w-0 items-center gap-3">
              {backTo ? (
                <Link
                  to={backTo}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#138A4B]/25 bg-[#E7F4E4] px-3.5 py-1.5 text-xs font-bold text-[#064B2E] transition-colors hover:bg-[#D4EED0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{backLabel}</span>
                </Link>
              ) : null}
              {stepLabel ? (
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold text-[#064B2E]">
                    {stepLabel}
                  </span>
                  {typeof stepPercent === 'number' ? (
                    <div
                      aria-hidden="true"
                      className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-[#D7EBD4] sm:block"
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#138A4B] to-[#75C943] transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.max(0, stepPercent))}%` }}
                      />
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
              aria-label="Se déconnecter"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C6D8C7] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#16261B] transition-colors hover:border-[#064B2E]/35 hover:bg-[#EFF7F1] hover:text-[#064B2E] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#45534B]" aria-hidden="true" />
              <span className="hidden sm:inline">
                {isLoggingOut ? 'Sortie...' : 'Se déconnecter'}
              </span>
            </button>
          </div>
          {logoutError ? (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {logoutError}
            </div>
          ) : null}

          {children}
        </main>
      </div>

      {/* Vague organique discrète et pied de page compact harmonisé */}
      <div className="relative bg-[#023D25]">
        <svg
          viewBox="0 0 1440 34"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none block h-6 w-full sm:h-8"
        >
          <path d="M0 0 L1440 0 L1440 16 C1160 2 860 30 520 20 C260 12 110 4 0 14 Z" fill="#F3EFE2" />
          <path d="M0 14 C160 26 420 28 720 18 C1020 8 1260 10 1440 20 L1440 34 L0 34 Z" fill="#138A4B" fillOpacity="0.45" />
          <path d="M880 34 C1090 12 1280 8 1440 20 L1440 34 Z" fill="#E6C84A" fillOpacity="0.7" />
        </svg>
        <footer className="bg-[#022C1A] px-4 py-4 text-center text-xs font-medium text-[#D2EAD5]">
          © {new Date().getFullYear()} AGRO — Espace de gestion des profils métier
        </footer>
      </div>
    </div>
  );
}
