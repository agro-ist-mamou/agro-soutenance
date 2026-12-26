import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  ArrowLeftRight,
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Home,
  Landmark,
  LayoutGrid,
  LifeBuoy,
  Mail,
  Menu,
  MessageCircle,
  MessageSquare,
  Sprout,
  Store,
  Tractor,
  Users,
  X,
} from 'lucide-react';
import logoUrl from '@/assets/images/logo-agro.png';
import { OPTIONAL_MODULES, PUBLIC_NAV_ITEMS } from './navigationSchema.js';

const ICON_MAP = {
  ArrowLeftRight,
  Award,
  BookOpen,
  CalendarDays,
  Home,
  Landmark,
  LayoutGrid,
  LifeBuoy,
  Mail,
  MessageCircle,
  MessageSquare,
  Sprout,
  Store,
  Tractor,
  Users,
};

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]/40 focus-visible:ring-offset-2';

function NavIcon({ name, className = 'h-4 w-4 shrink-0' }) {
  const Icon = ICON_MAP[name] ?? LayoutGrid;
  return <Icon className={className} aria-hidden="true" />;
}

export function PublicNavbar({
  embedded = false,
  initialOpenMenu = null,
  showPreviewNotes = embedded,
}) {
  const { pathname } = useLocation();
  const [openMenu, setOpenMenu] = useState(initialOpenMenu);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState('services');
  const [scrolled, setScrolled] = useState(false);
  const rootRef = useRef(null);
  const triggerRefs = useRef({});
  const mobileToggleRef = useRef(null);
  const prevPathnameRef = useRef(pathname);

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      setOpenMenu(null);
      setMobileOpen(false);
    }
  }, [pathname]);

  useEffect(() => {
    if (embedded) return undefined;
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [embedded]);

  useEffect(() => {
    if (!mobileOpen || embedded) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen, embedded]);

  useEffect(() => {
    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        if (mobileOpen) {
          setMobileOpen(false);
          mobileToggleRef.current?.focus();
        } else if (openMenu) {
          const trigger = triggerRefs.current[openMenu];
          setOpenMenu(null);
          trigger?.focus();
        }
      }
    }
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu, mobileOpen]);

  const headerClass = embedded
    ? 'relative w-full rounded-xl border border-[#E2E8F0] bg-white shadow-[0_2px_10px_-6px_rgba(23,43,32,0.08)]'
    : `fixed inset-x-0 top-0 z-40 border-b border-[#E2E8F0] bg-white transition-shadow duration-150 ${
        scrolled ? 'shadow-[0_4px_18px_-12px_rgba(11,77,34,0.14)]' : ''
      }`;

  return (
    <header ref={rootRef} className={headerClass}>
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-6 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        {/* Zone gauche : Logo AGRO réel seul (sans doublon typographique) */}
        <Link
          to="/"
          onClick={() => {
            setOpenMenu(null);
            setMobileOpen(false);
          }}
          className={`flex shrink-0 items-center rounded-md ${FOCUS}`}
        >
          <img
            src={logoUrl}
            alt="AGRO — Accueil"
            className="h-9 w-auto object-contain lg:h-10"
          />
        </Link>

        {/* Zone centrale : 4 rubriques publiques validées */}
        <nav
          aria-label="Navigation publique AGRO"
          className="hidden h-full items-center gap-1 lg:flex"
        >
          {PUBLIC_NAV_ITEMS.map((item) => {
            const hasDropdown = Array.isArray(item.items);
            const isOpen = openMenu === item.id;
            const isActiveHome =
              !hasDropdown && pathname === '/' && openMenu === null;

            if (!hasDropdown) {
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  aria-current={isActiveHome ? 'page' : undefined}
                  className={`relative inline-flex h-10 items-center whitespace-nowrap rounded-md px-3.5 text-[14px] font-medium transition-colors duration-150 ${FOCUS} ${
                    isActiveHome
                      ? 'text-[#0B4D22]'
                      : 'text-[#172B20] hover:text-[#0B4D22]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3.5 -bottom-[16px] h-[2px] rounded-full transition-opacity duration-150 ${
                      isActiveHome ? 'bg-[#15803D] opacity-100' : 'opacity-0'
                    }`}
                  />
                </Link>
              );
            }

            return (
              <div key={item.id} className="relative">
                <button
                  ref={(el) => {
                    triggerRefs.current[item.id] = el;
                  }}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`public-menu-${item.id}`}
                  onClick={() =>
                    setOpenMenu((current) =>
                      current === item.id ? null : item.id,
                    )
                  }
                  className={`relative inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 text-[14px] font-medium transition-colors duration-150 ${FOCUS} ${
                    isOpen
                      ? 'bg-[#F8FAFC] text-[#0B4D22]'
                      : 'text-[#172B20] hover:bg-[#F8FAFC] hover:text-[#0B4D22]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[#64748B] transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-[#15803D]' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3.5 -bottom-[16px] h-[2px] rounded-full bg-[#15803D] transition-opacity duration-150 ${
                      isOpen ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>

                {isOpen ? (
                  <div
                    id={`public-menu-${item.id}`}
                    className={`absolute top-[56px] z-50 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_16px_38px_-14px_rgba(11,77,34,0.16)] ${
                      item.id === 'services'
                        ? '-left-36 w-[720px]'
                        : item.id === 'aide'
                          ? 'right-0 w-[320px]'
                          : '-left-16 w-[480px]'
                    }`}
                  >
                    <ul
                      className={
                        item.id === 'services'
                          ? 'grid grid-cols-3 gap-2'
                          : item.id === 'communaute'
                            ? 'grid grid-cols-2 gap-2'
                            : 'space-y-1'
                      }
                    >
                      {item.items.map((sub) => {
                        const rowContent = (
                          <>
                            <span
                              aria-hidden="true"
                              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#15803D]"
                            >
                              <NavIcon name={sub.icon} className="h-[17px] w-[17px]" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[13.5px] font-semibold leading-snug text-[#172B20]">
                                {sub.label}
                              </span>
                              <span className="mt-0.5 block text-[12px] leading-[1.4] text-[#64748B]">
                                {sub.description}
                              </span>
                              {sub.status === 'soon' ? (
                                <span className="mt-1 block text-[11px] font-medium text-[#94A3B8]">
                                  Bientôt disponible
                                </span>
                              ) : null}
                            </span>
                          </>
                        );

                        if (sub.to) {
                          return (
                            <li key={sub.id}>
                              <Link
                                to={sub.to}
                                onClick={() => setOpenMenu(null)}
                                className={`flex h-full items-start gap-3 rounded-lg px-3 py-2.5 transition-colors duration-150 hover:bg-[#F8FAFC] ${FOCUS}`}
                              >
                                {rowContent}
                              </Link>
                            </li>
                          );
                        }

                        return (
                          <li key={sub.id}>
                            <div
                              aria-disabled="true"
                              className="flex h-full items-start gap-3 rounded-lg px-3 py-2.5 text-left opacity-80"
                            >
                              {rowContent}
                            </div>
                          </li>
                        );
                      })}

                      {/* Complément équilibré pour la grille 3x2 de Services (aucune case orpheline) */}
                      {item.id === 'services' ? (
                        <li>
                          <Link
                            to="/#services"
                            onClick={() => setOpenMenu(null)}
                            className={`group flex h-full flex-col justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-3 transition-colors duration-150 hover:border-[#15803D]/40 ${FOCUS}`}
                          >
                            <div>
                              <span className="block text-[13.5px] font-semibold leading-snug text-[#0B4D22]">
                                Tous nos services
                              </span>
                              <span className="mt-0.5 block text-[12px] leading-[1.4] text-[#64748B]">
                                Découvrir la présentation complète sur l&apos;accueil
                              </span>
                            </div>
                            <span className="mt-2.5 inline-flex items-center gap-1 text-[12px] font-semibold text-[#15803D]">
                              <span>Voir la section</span>
                              <ArrowRight
                                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                            </span>
                          </Link>
                        </li>
                      ) : null}
                    </ul>

                    {showPreviewNotes && item.id === 'services' ? (
                      <div className="mt-3 rounded-lg border border-dashed border-amber-300 bg-amber-50/70 px-3.5 py-2.5 text-[12px] text-amber-900">
                        <span className="font-semibold">
                          Évolutif (facultatif) :
                        </span>{' '}
                        {OPTIONAL_MODULES.map((mod) => mod.label).join(' · ')}
                      </div>
                    ) : null}

                    {showPreviewNotes && item.accessNote ? (
                      <p className="mt-2.5 border-t border-[#E2E8F0] pt-2.5 text-[12px] text-amber-800">
                        {item.accessNote}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>

        {/* Zone droite : Actions publiques rounded-lg hiérarchisées */}
        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <Link
            to="/login"
            className={`inline-flex h-10 items-center justify-center whitespace-nowrap rounded-lg border border-[#E2E8F0] bg-white px-4 text-[14px] font-semibold text-[#172B20] transition-colors duration-150 hover:border-[#CBD5E1] hover:bg-[#F8FAFC] ${FOCUS}`}
          >
            Se connecter
          </Link>
          <Link
            to="/register"
            className={`inline-flex h-10 items-center justify-center whitespace-nowrap rounded-lg bg-[#15803D] px-4 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#166534] ${FOCUS}`}
          >
            Créer un compte
          </Link>
        </div>

        {/* Bouton tiroir mobile */}
        <button
          ref={mobileToggleRef}
          type="button"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Fermer le menu public' : 'Ouvrir le menu public'}
          onClick={() => setMobileOpen((open) => !open)}
          className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#172B20] transition-colors hover:bg-[#F8FAFC] lg:hidden ${FOCUS}`}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Tiroir mobile public pleine hauteur */}
      {mobileOpen ? (
        <div
          className={
            embedded
              ? 'border-t border-[#E2E8F0] bg-white p-3 lg:hidden'
              : 'fixed inset-0 top-16 z-40 flex justify-end lg:hidden'
          }
        >
          {!embedded ? (
            <div
              aria-hidden="true"
              onClick={() => {
                setMobileOpen(false);
                mobileToggleRef.current?.focus();
              }}
              className="absolute inset-0 bg-[#172B20]/25"
            />
          ) : null}

          <nav
            aria-label="Navigation mobile publique"
            className={
              embedded
                ? 'w-full'
                : 'relative z-10 flex h-full w-full max-w-[420px] flex-col border-l border-[#E2E8F0] bg-white shadow-xl'
            }
          >
            <div className={embedded ? '' : 'flex-1 overflow-y-auto px-4 py-4'}>
              <ul className="space-y-1">
                {PUBLIC_NAV_ITEMS.map((item) => {
                  const hasDropdown = Array.isArray(item.items);
                  const expanded = mobileAccordion === item.id;

                  if (!hasDropdown) {
                    return (
                      <li key={item.id}>
                        <Link
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className={`flex min-h-[48px] items-center gap-3 rounded-lg px-3 text-[15px] font-semibold text-[#172B20] transition-colors hover:bg-[#F8FAFC] ${FOCUS}`}
                        >
                          <NavIcon name={item.icon} className="h-[18px] w-[18px] text-[#15803D]" />
                          <span>{item.label}</span>
                        </Link>
                      </li>
                    );
                  }

                  return (
                    <li
                      key={item.id}
                      className="rounded-lg border border-[#E2E8F0] bg-white"
                    >
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() =>
                          setMobileAccordion((current) =>
                            current === item.id ? null : item.id,
                          )
                        }
                        className={`flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 text-[15px] font-semibold text-[#172B20] transition-colors hover:bg-[#F8FAFC] ${FOCUS}`}
                      >
                        <span className="flex items-center gap-3">
                          <NavIcon name={item.icon} className="h-[18px] w-[18px] text-[#15803D]" />
                          <span>{item.label}</span>
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#64748B] transition-transform duration-150 ${
                            expanded ? 'rotate-180 text-[#15803D]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {expanded ? (
                        <ul className="space-y-0.5 border-t border-[#E2E8F0] px-2 py-2">
                          {item.items.map((sub) => {
                            const rowInner = (
                              <>
                                <span className="min-w-0 truncate">{sub.label}</span>
                                {sub.status === 'soon' ? (
                                  <span className="shrink-0 text-[11px] font-medium text-[#94A3B8]">
                                    {showPreviewNotes ? 'Bientôt' : 'Bientôt disponible'}
                                  </span>
                                ) : null}
                              </>
                            );

                            if (sub.to) {
                              return (
                                <li key={sub.id}>
                                  <Link
                                    to={sub.to}
                                    onClick={() => setMobileOpen(false)}
                                    className={`flex min-h-[44px] items-center justify-between gap-2 rounded-md px-3 text-[14px] text-[#172B20] transition-colors hover:bg-[#F8FAFC] ${FOCUS}`}
                                  >
                                    {rowInner}
                                  </Link>
                                </li>
                              );
                            }

                            return (
                              <li key={sub.id}>
                                <div
                                  aria-disabled="true"
                                  className="flex min-h-[44px] items-center justify-between gap-2 rounded-md px-3 text-[14px] text-[#64748B]"
                                >
                                  {rowInner}
                                </div>
                              </li>
                            );
                          })}
                          {showPreviewNotes && item.id === 'services' ? (
                            <li className="mt-1 rounded-md border border-dashed border-amber-300 bg-amber-50/70 px-3 py-2 text-[11.5px] text-amber-900">
                              Facultatif :{' '}
                              {OPTIONAL_MODULES.map((m) => m.label).join(' · ')}
                            </li>
                          ) : null}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div
              className={
                embedded
                  ? 'mt-3 grid gap-2 border-t border-[#E2E8F0] pt-3'
                  : 'grid gap-2.5 border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-4 pb-[calc(16px+env(safe-area-inset-bottom))]'
              }
            >
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className={`flex min-h-[46px] items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-4 text-[14.5px] font-semibold text-[#172B20] transition-colors hover:bg-[#F8FAFC] ${FOCUS}`}
              >
                Se connecter
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className={`flex min-h-[46px] items-center justify-center rounded-lg bg-[#15803D] px-4 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#166534] ${FOCUS}`}
              >
                Créer un compte
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
