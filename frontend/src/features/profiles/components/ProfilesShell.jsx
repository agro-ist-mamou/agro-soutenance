import { ArrowLeft, LogOut } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import logoUrl from '@/assets/images/logo-agro.png';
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
    <div className="min-h-screen flex flex-col bg-[#F5F9F6] text-[#0D2E1B]">
      {/* Barre supérieure cohérente avec la maquette validée Lot 2 */}
      <header className="sticky top-0 z-30 bg-[#0B4D26] text-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              className="inline-flex shrink-0 items-center rounded-lg bg-white px-2.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <img
                src={logoUrl}
                alt="AGRO — Accueil"
                className="h-7 w-auto object-contain"
              />
            </Link>
            <span
              aria-hidden="true"
              className="hidden h-5 w-px bg-white/25 md:inline-block"
            />
            <span className="hidden truncate text-xs font-medium text-emerald-100 md:inline">
              Une agriculture connectée pour une Guinée prospère
            </span>
          </div>

          {stepLabel ? (
            <div className="hidden items-center gap-3 sm:flex">
              <span className="text-xs font-semibold text-emerald-50">
                {stepLabel}
              </span>
              {typeof stepPercent === 'number' ? (
                <div
                  aria-hidden="true"
                  className="h-1.5 w-24 overflow-hidden rounded-full bg-white/20"
                >
                  <div
                    className="h-full rounded-full bg-[#22C55E] transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(0, stepPercent))}%` }}
                  />
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="flex items-center gap-2 shrink-0">
            {backTo ? (
              <Link
                to={backTo}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{backLabel}</span>
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
              aria-label="Se déconnecter"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/25 bg-transparent px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/15 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {isLoggingOut ? 'Sortie...' : 'Se déconnecter'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Contenu principal avec fond paysager doux */}
      <div className="relative flex-1 overflow-x-clip">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-30"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(245,249,246,0.35), rgba(245,249,246,1)), url('${BG_HILLS_URL}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center top',
          }}
        />

        <main className="relative z-10 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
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
