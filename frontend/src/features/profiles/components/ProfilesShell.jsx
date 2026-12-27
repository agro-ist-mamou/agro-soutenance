import { ArrowLeft, LogOut } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { UnifiedNavbar } from '@/components/navigation/UnifiedNavbar.jsx';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { ApiRequestError } from '@/services/api/apiClient.js';

const BG_HILLS_URL = '/maquettes/lot2-profils/assets/bg-hills.jpg';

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

      {/* Contenu principal avec fond paysager doux */}
      <div className="relative flex-1 overflow-x-clip pt-[88px] sm:pt-[96px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-30"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(243,239,226,0.35), rgba(243,239,226,1)), url('${BG_HILLS_URL}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center top',
          }}
        />

        <main className="relative z-10 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C6D8C7] bg-[#FBF9F2]/94 px-4 py-3 shadow-sm backdrop-blur-sm">
            <div className="flex items-center gap-3 min-w-0">
              {backTo ? (
                <Link
                  to={backTo}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0B6B19]/25 bg-[#F1F7F0] px-3.5 py-1.5 text-xs font-semibold text-[#0E4D22] transition-colors hover:bg-[#DFF0DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7A1E]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{backLabel}</span>
                </Link>
              ) : null}
              {stepLabel ? (
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-semibold text-[#0E4D22]">
                    {stepLabel}
                  </span>
                  {typeof stepPercent === 'number' ? (
                    <div
                      aria-hidden="true"
                      className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-[#DFF0DA] sm:block"
                    >
                      <div
                        className="h-full rounded-full bg-[#0B6B19] transition-all duration-300"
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
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7A1E]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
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

      {/* Pied de page sobre harmonisé avec la maquette */}
      <footer className="bg-[#032510] px-4 py-4 text-center text-xs text-emerald-100/90">
        AGRO — IST Mamou · Espace de gestion des profils métier
      </footer>
    </div>
  );
}
