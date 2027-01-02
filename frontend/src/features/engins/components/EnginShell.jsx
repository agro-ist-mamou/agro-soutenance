import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  PlusCircle,
  Tractor,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { AGRO_SIDEBAR_LOGO, ENGIN_HERO_IMAGES } from '../constants/enginMedia.js';
import { hasActiveProprietaireProfile } from '../utils/enginPermissions.js';

const PROFILE_LABELS = {
  AGRICULTEUR: 'Agriculteur',
  PROPRIETAIRE: 'Propriétaire',
  COOPERATIVE: 'Coopérative',
  FOURNISSEUR: 'Fournisseur',
  ONG: 'ONG',
};

function getInitials(user) {
  const first = (user?.prenom ?? '').trim().charAt(0);
  const last = (user?.nom ?? '').trim().charAt(0);
  const combined = `${first}${last}`.toUpperCase();
  return combined || 'AG';
}

function getProfileSummary(activeProfile, profiles) {
  if (activeProfile?.type && PROFILE_LABELS[activeProfile.type]) {
    return PROFILE_LABELS[activeProfile.type];
  }
  if (hasActiveProprietaireProfile(profiles)) {
    return 'Propriétaire';
  }
  if (Array.isArray(profiles) && profiles.length > 0) {
    return PROFILE_LABELS[profiles[0].type] ?? 'Membre AGRO';
  }
  return 'Utilisateur';
}

export function EnginShell({
  backTo = null,
  backLabel = 'Retour',
  title = null,
  subtitle = null,
  actions = null,
  breadcrumbs = [],
  heroImage = null,
  heroVariant = 'catalog',
  heroContent = null,
  topBarContent = null,
  children,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profiles, activeProfile, logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [enginsExpanded, setEnginsExpanded] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isProprietaire = hasActiveProprietaireProfile(profiles);
  const pathname = location.pathname;

  const isCatalogActive = pathname === '/engins';
  const isMyEnginsActive = pathname === '/engins/mes';
  const isCreateActive = pathname === '/engins/nouveau';

  useEffect(() => {
    if (!mobileMenuOpen) {
      return undefined;
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
      await navigate('/login', { replace: true });
    } catch {
      setIsLoggingOut(false);
    }
  }

  const resolvedHeroImage =
    heroVariant === 'none'
      ? null
      : heroImage ??
        (heroVariant === 'mes'
          ? ENGIN_HERO_IMAGES.mes
          : ENGIN_HERO_IMAGES.catalog);

  const displayName =
    [user?.prenom, user?.nom].filter(Boolean).join(' ').trim() ||
    user?.email ||
    'Utilisateur AGRO';
  const profileLabel = getProfileSummary(activeProfile, profiles);
  const initials = getInitials(user);

  const navLinkBase =
    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FE388]';

  const sidebarContent = (
    <div className="flex h-full flex-col bg-linear-to-b from-[#043721] via-[#032D1B] to-[#022114] text-white">
      {/* Brand */}
      <div className="flex h-18 shrink-0 items-center justify-between px-5">
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FE388]"
        >
          <img
            src={AGRO_SIDEBAR_LOGO}
            alt="AGRO"
            className="h-9 w-9 shrink-0 rounded-full bg-white/95 object-contain p-0.5 shadow-sm"
          />
          <span className="text-xl font-bold tracking-tight text-white whitespace-nowrap">
            AGRO
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Fermer le menu"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FE388]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Navigation principale"
        className="flex-1 space-y-1.5 overflow-y-auto px-3.5 py-4"
      >
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className={`${navLinkBase} text-[#DCEEE2] hover:bg-white/8 hover:text-white`}
        >
          <Home className="h-4.5 w-4.5 shrink-0 text-[#9AD3AA]" aria-hidden="true" />
          <span>Accueil</span>
        </Link>

        <Link
          to="/compte"
          onClick={() => setMobileMenuOpen(false)}
          className={`${navLinkBase} text-[#DCEEE2] hover:bg-white/8 hover:text-white`}
        >
          <User className="h-4.5 w-4.5 shrink-0 text-[#9AD3AA]" aria-hidden="true" />
          <span>Mon compte</span>
        </Link>

        <div className="pt-3">
          <button
            type="button"
            aria-expanded={enginsExpanded}
            onClick={() => setEnginsExpanded((prev) => !prev)}
            className="flex w-full cursor-pointer items-center justify-between rounded-xl bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FE388]"
          >
            <span className="flex items-center gap-3 whitespace-nowrap">
              <Tractor className="h-4.5 w-4.5 shrink-0 text-[#8FE388]" aria-hidden="true" />
              <span>Engins</span>
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-[#B8DFC2] transition-transform duration-150 ${
                enginsExpanded ? 'rotate-0' : '-rotate-90'
              }`}
              aria-hidden="true"
            />
          </button>

          {enginsExpanded ? (
            <div className="mt-1.5 space-y-1 pl-2">
              <Link
                to="/engins"
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isCatalogActive ? 'page' : undefined}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FE388] ${
                  isCatalogActive
                    ? 'bg-[#1D9A3D] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(29,154,61,0.75)]'
                    : 'font-medium text-[#D6EBDC] hover:bg-white/8 hover:text-white'
                }`}
              >
                <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Catalogue</span>
              </Link>

              <Link
                to="/engins/mes"
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isMyEnginsActive ? 'page' : undefined}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FE388] ${
                  isMyEnginsActive
                    ? 'bg-[#1D9A3D] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(29,154,61,0.75)]'
                    : 'font-medium text-[#D6EBDC] hover:bg-white/8 hover:text-white'
                }`}
              >
                <Tractor className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Mes engins</span>
              </Link>

              {isProprietaire ? (
                <Link
                  to="/engins/nouveau"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={isCreateActive ? 'page' : undefined}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FE388] ${
                    isCreateActive
                      ? 'bg-[#1D9A3D] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(29,154,61,0.75)]'
                      : 'font-medium text-[#D6EBDC] hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Publier un engin</span>
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
      </nav>

      {/* User Footer */}
      <div className="shrink-0 border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-white/6 p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1D9A3D] text-xs font-bold tracking-wide text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-white">
              {displayName}
            </p>
            <p className="truncate text-xs text-[#B5D7BE]">{profileLabel}</p>
          </div>
          <button
            type="button"
            disabled={isLoggingOut}
            onClick={() => void handleLogout()}
            title="Se déconnecter"
            aria-label="Se déconnecter"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#C7E3CE] transition-colors hover:bg-white/12 hover:text-white disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FE388]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F7F3] text-[#14231A]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#022114]/60 backdrop-blur-xs"
            role="presentation"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 h-full w-68 max-w-[82vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar (compact <= 56px) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#DCE5DA] bg-white/95 px-4 backdrop-blur-sm lg:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Ouvrir le menu de navigation"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#D4E0D2] bg-white text-[#053822] hover:bg-[#F1F6F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <Link to="/engins" className="flex items-center gap-2 whitespace-nowrap">
              <img
                src={AGRO_SIDEBAR_LOGO}
                alt="AGRO"
                className="h-7 w-7 rounded-full object-contain"
              />
              <span className="text-base font-bold tracking-tight text-[#053822]">
                AGRO
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {isProprietaire && !isCreateActive ? (
              <Link
                to="/engins/nouveau"
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0B6B2E] px-3 text-xs font-semibold text-white hover:bg-[#085222]"
              >
                <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Publier</span>
              </Link>
            ) : (
              <Link
                to="/engins/mes"
                className="inline-flex h-9 items-center whitespace-nowrap rounded-lg border border-[#CFDCCF] bg-white px-3 text-xs font-semibold text-[#053822]"
              >
                Mes engins
              </Link>
            )}
          </div>
        </header>

        {/* Optional Desktop Context Top Bar (used by Detail page) */}
        {topBarContent ? (
          <div className="border-b border-[#E0E8DE] bg-white">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
              {topBarContent}
            </div>
          </div>
        ) : null}

        {/* Optional Photographic Hero Banner */}
        {resolvedHeroImage ? (
          <section
            className={`relative overflow-hidden bg-[#04331F] ${
              heroVariant === 'compact'
                ? 'min-h-40 sm:min-h-44'
                : heroVariant === 'mes'
                  ? 'min-h-44 sm:min-h-52'
                  : 'min-h-52 sm:min-h-60 lg:min-h-66'
            }`}
          >
            <img
              src={resolvedHeroImage}
              alt=""
              aria-hidden="true"
              className={`absolute inset-0 h-full w-full object-cover ${
                heroVariant === 'catalog'
                  ? 'object-[70%_40%]'
                  : heroVariant === 'compact'
                    ? 'object-[72%_35%]'
                    : 'object-center'
              }`}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  heroVariant === 'compact'
                    ? 'linear-gradient(95deg, rgba(2,42,24,0.92) 0%, rgba(4,56,34,0.82) 48%, rgba(4,56,34,0.38) 78%, rgba(4,56,34,0.18) 100%)'
                    : 'linear-gradient(95deg, rgba(2,42,24,0.93) 0%, rgba(4,56,34,0.80) 46%, rgba(4,56,34,0.32) 78%, rgba(2,42,24,0.14) 100%)',
              }}
            />

            <div className="relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col justify-between gap-4 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-[#DCF0E2]">
                  {backTo ? (
                    <Link
                      to={backTo}
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-white/15 px-3 font-medium text-white backdrop-blur-xs transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FE388]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{backLabel}</span>
                    </Link>
                  ) : null}

                  {breadcrumbs.length > 0 ? (
                    <nav
                      aria-label="Fil d’Ariane"
                      className="hidden min-w-0 items-center gap-1.5 sm:flex"
                    >
                      {breadcrumbs.map((item, idx) => (
                        <span
                          key={`${item.label}-${idx}`}
                          className="inline-flex min-w-0 items-center gap-1.5"
                        >
                          {idx > 0 ? (
                            <ChevronRight
                              className="h-3.5 w-3.5 shrink-0 text-white/55"
                              aria-hidden="true"
                            />
                          ) : null}
                          {item.to ? (
                            <Link
                              to={item.to}
                              className="truncate text-[#DFF2E4] hover:text-white hover:underline"
                            >
                              {item.label}
                            </Link>
                          ) : (
                            <span className="truncate font-semibold text-white">
                              {item.label}
                            </span>
                          )}
                        </span>
                      ))}
                    </nav>
                  ) : null}
                </div>

                {actions ? (
                  <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
                ) : null}
              </div>

              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="max-w-2xl">
                  {title ? (
                    <h1
                      className={`font-bold tracking-tight text-white text-balance drop-shadow-[0_2px_10px_rgba(2,30,18,0.45)] ${
                        heroVariant === 'compact'
                          ? 'text-2xl sm:text-3xl'
                          : 'text-3xl sm:text-[2.35rem] leading-[1.12]'
                      }`}
                    >
                      {title}
                    </h1>
                  ) : null}
                  {subtitle ? (
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#E7F5EA] sm:text-[0.95rem]">
                      {subtitle}
                    </p>
                  ) : null}
                </div>
                {heroContent ? <div className="shrink-0">{heroContent}</div> : null}
              </div>
            </div>
          </section>
        ) : null}

        {/* Main Content */}
        <main
          className={`mx-auto w-full max-w-6xl flex-1 px-4 pb-12 sm:px-6 lg:px-8 ${
            resolvedHeroImage ? 'pt-6' : 'pt-6'
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
