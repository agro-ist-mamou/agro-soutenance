import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  AlertCircle,
  ArrowLeftRight,
  Award,
  BadgeCheck,
  BarChart3,
  Bell,
  Briefcase,
  CalendarDays,
  ChevronDown,
  CreditCard,
  FileSpreadsheet,
  HelpCircle,
  Home,
  Landmark,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  MessageCircle,
  MessageSquare,
  Settings,
  ShieldCheck,
  Sprout,
  Store,
  Tractor,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import logoUrl from '@/assets/images/logo-agro.png';
import {
  AUTHENTICATED_NAV_GROUPS,
  HELP_MENU,
  MESSAGES_MENU,
  MOBILE_BOTTOM_TABS,
  NOTIFICATIONS_MENU,
  OPTIONAL_MODULES,
  PROFILE_MENU_ITEMS,
  PUBLIC_NAV_ITEMS,
} from './navigationSchema.js';
import {
  NAV_MODE,
  buildLiveProfileMenuItems,
  buildUserProfileSummary,
  getSimpleUserNavSections,
  groupProfileMenuItems,
} from './navigationState.js';

const ICON_MAP = {
  ArrowLeftRight,
  Award,
  BadgeCheck,
  BarChart3,
  Bell,
  Briefcase,
  CalendarDays,
  CreditCard,
  FileSpreadsheet,
  Home,
  Landmark,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  MessageCircle,
  MessageSquare,
  Settings,
  Sprout,
  Store,
  Tractor,
  User,
  UserPlus,
  Users,
};

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]/40 focus-visible:ring-offset-2';

function NavIcon({ name, className = 'h-4 w-4 shrink-0' }) {
  const Icon = ICON_MAP[name] ?? LayoutGrid;
  return <Icon className={className} aria-hidden="true" />;
}

function ProfileActionRow({ item, onNavigate, isMobile = false }) {
  const rowClasses = isMobile
    ? `flex min-h-[48px] items-center gap-3 rounded-lg px-3 transition-colors duration-150 ${FOCUS}`
    : `flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition-colors duration-150 ${FOCUS}`;

  if (item.to) {
    return (
      <Link
        to={item.to}
        onClick={onNavigate}
        className={`${rowClasses} hover:bg-[#F8FAFC]`}
      >
        <NavIcon
          name={item.icon}
          className={
            isMobile
              ? 'h-[18px] w-[18px] shrink-0 text-[#15803D]'
              : 'mt-0.5 h-4 w-4 shrink-0 text-[#15803D]'
          }
        />
        <span className="min-w-0 flex-1">
          <span
            className={
              isMobile
                ? 'block text-[14.5px] font-semibold text-[#172B20]'
                : 'block text-[13.5px] font-semibold leading-snug text-[#172B20]'
            }
          >
            {item.label}
          </span>
          {!isMobile && item.description ? (
            <span className="mt-0.5 block text-[12px] leading-snug text-[#64748B]">
              {item.description}
            </span>
          ) : null}
        </span>
      </Link>
    );
  }

  return (
    <div
      aria-disabled="true"
      className={
        isMobile
          ? 'flex min-h-[44px] items-center justify-between gap-2 rounded-lg px-3 text-[14px] text-[#64748B]'
          : 'flex items-start gap-2.5 rounded-lg px-2.5 py-2 opacity-80'
      }
    >
      <span className="flex min-w-0 items-start gap-2.5">
        <NavIcon
          name={item.icon}
          className={
            isMobile
              ? 'mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]'
              : 'mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]'
          }
        />
        <span className="min-w-0 flex-1">
          <span
            className={
              isMobile
                ? 'block text-[14px] font-medium text-[#64748B]'
                : 'block text-[13px] font-medium leading-snug text-[#64748B]'
            }
          >
            {item.label}
          </span>
          {!isMobile && item.description ? (
            <span className="mt-0.5 block text-[11.5px] leading-snug text-[#94A3B8]">
              {item.description}
            </span>
          ) : null}
          {!isMobile ? (
            <span className="mt-0.5 block text-[11px] font-medium text-[#94A3B8]">
              Bientôt disponible
            </span>
          ) : null}
        </span>
      </span>
      {isMobile ? (
        <span className="shrink-0 text-[11px] font-medium text-[#94A3B8]">
          Bientôt disponible
        </span>
      ) : null}
    </div>
  );
}

export function AuthenticatedNavbar({
  embedded = false,
  initialOpenPanel = null,
  showPreviewNotes = embedded,
  authState = null,
}) {
  const { pathname } = useLocation();
  const [openPanel, setOpenPanel] = useState(initialOpenPanel);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState(
    authState?.mode === NAV_MODE.SIMPLE_USER ? 'services' : 'activites',
  );
  const [activeBottomTab, setActiveBottomTab] = useState('accueil');
  const [scrolled, setScrolled] = useState(false);
  const rootRef = useRef(null);
  const triggerRefs = useRef({});
  const mobileToggleRef = useRef(null);
  const profilePanelRef = useRef(null);
  const prevPathnameRef = useRef(pathname);

  const isLive = Boolean(authState);
  const isSimpleUserMode = isLive && authState.mode === NAV_MODE.SIMPLE_USER;

  const summary = isLive
    ? buildUserProfileSummary({
        user: authState.user,
        profiles: authState.profiles,
        activeProfile: authState.activeProfile,
      })
    : null;

  const profileMenuItems = isLive
    ? buildLiveProfileMenuItems({
        mode: authState.mode,
        activeProfile: authState.activeProfile,
        hasMultipleProfiles: authState.hasMultipleProfiles,
        availableProfileTypes: authState.availableProfileTypes,
      })
    : PROFILE_MENU_ITEMS;

  const groupedProfileItems = isLive
    ? groupProfileMenuItems(profileMenuItems)
    : null;

  const simpleUserSections = isSimpleUserMode
    ? getSimpleUserNavSections(PUBLIC_NAV_ITEMS)
    : [];

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      setOpenPanel(null);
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
        setOpenPanel(null);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        if (mobileOpen) {
          setMobileOpen(false);
          mobileToggleRef.current?.focus();
        } else if (openPanel) {
          const trigger = triggerRefs.current[openPanel];
          setOpenPanel(null);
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
  }, [openPanel, mobileOpen]);

  const toggle = (panelId) => {
    if (isLive && authState.logoutError && panelId !== 'profil') {
      authState.onClearLogoutError?.();
    }
    setOpenPanel((current) => (current === panelId ? null : panelId));
  };

  const handleProfileKeyDown = (event) => {
    if (!profilePanelRef.current) return;
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

    const focusables = Array.from(
      profilePanelRef.current.querySelectorAll('a[href], button:not(:disabled)'),
    );
    if (focusables.length === 0) return;

    event.preventDefault();
    const index = focusables.indexOf(document.activeElement);
    if (event.key === 'ArrowDown') {
      const next = index === -1 ? 0 : (index + 1) % focusables.length;
      focusables[next]?.focus();
    } else {
      const prev = index <= 0 ? focusables.length - 1 : index - 1;
      focusables[prev]?.focus();
    }
  };

  const handleLogoutClick = async () => {
    if (!isLive || typeof authState.onLogout !== 'function') {
      return;
    }
    await authState.onLogout();
  };

  const wrapperClass = embedded
    ? 'relative w-full'
    : 'fixed inset-x-0 top-0 z-40';

  const headerClass = embedded
    ? 'rounded-xl border border-[#E2E8F0] bg-white shadow-[0_2px_10px_-6px_rgba(23,43,32,0.08)]'
    : `border-b border-[#E2E8F0] bg-white transition-shadow duration-150 ${
        scrolled ? 'shadow-[0_4px_18px_-12px_rgba(11,77,34,0.14)]' : ''
      }`;

  return (
    <div ref={rootRef} className={wrapperClass}>
      <header className={headerClass}>
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px] lg:px-8">
          {/* Logo AGRO réel seul (sans doublon typographique) */}
          <Link
            to="/"
            onClick={() => {
              setOpenPanel(null);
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

          {/* Navigation principale desktop */}
          {isSimpleUserMode ? (
            <nav
              aria-label="Navigation utilisateur simple AGRO"
              className="hidden h-full items-center gap-1 xl:flex"
            >
              <Link
                to="/"
                aria-current={pathname === '/' ? 'page' : undefined}
                className={`relative inline-flex h-10 items-center whitespace-nowrap rounded-md px-3.5 text-[14px] font-medium transition-colors duration-150 ${FOCUS} ${
                  pathname === '/'
                    ? 'text-[#0B4D22]'
                    : 'text-[#172B20] hover:text-[#0B4D22]'
                }`}
              >
                <span>Accueil</span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-3.5 -bottom-[16px] h-[2px] rounded-full transition-opacity duration-150 ${
                    pathname === '/' ? 'bg-[#15803D] opacity-100' : 'opacity-0'
                  }`}
                />
              </Link>

              {simpleUserSections.map((section) => {
                const panelId = `simple-${section.id}`;
                const isOpen = openPanel === panelId;
                return (
                  <div key={section.id} className="relative">
                    <button
                      ref={(el) => {
                        triggerRefs.current[panelId] = el;
                      }}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`simple-menu-${section.id}`}
                      onClick={() => toggle(panelId)}
                      className={`relative inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 text-[14px] font-medium transition-colors duration-150 ${FOCUS} ${
                        isOpen
                          ? 'bg-[#F8FAFC] text-[#0B4D22]'
                          : 'text-[#172B20] hover:bg-[#F8FAFC] hover:text-[#0B4D22]'
                      }`}
                    >
                      <span>{section.label}</span>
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
                        id={`simple-menu-${section.id}`}
                        className="absolute left-0 top-[56px] z-50 w-[340px] rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-[0_16px_38px_-14px_rgba(11,77,34,0.16)]"
                      >
                        <ul className="space-y-1">
                          {section.items.map((sub) => (
                            <li key={sub.id}>
                              <div
                                aria-disabled="true"
                                className="flex items-start gap-3 rounded-lg px-2.5 py-2 opacity-80"
                              >
                                <span
                                  aria-hidden="true"
                                  className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]"
                                >
                                  <NavIcon name={sub.icon} className="h-4 w-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block text-[13.5px] font-medium leading-snug text-[#64748B]">
                                    {sub.label}
                                  </span>
                                  <span className="mt-0.5 block text-[12px] leading-[1.35] text-[#94A3B8]">
                                    {sub.description}
                                  </span>
                                  <span className="mt-0.5 block text-[11px] font-medium text-[#94A3B8]">
                                    Bientôt disponible
                                  </span>
                                </span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                );
              })}

              <Link
                to="/compte"
                className={`inline-flex h-10 items-center whitespace-nowrap rounded-md px-3.5 text-[14px] font-medium text-[#172B20] transition-colors duration-150 hover:bg-[#F8FAFC] hover:text-[#0B4D22] ${FOCUS}`}
              >
                Mon compte
              </Link>

              <Link
                to="/profils/ajouter"
                className={`ml-2 inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#15803D]/40 bg-white px-3.5 text-[13px] font-semibold text-[#0B4D22] transition-colors duration-150 hover:border-[#15803D] hover:bg-[#F8FAFC] ${FOCUS}`}
              >
                <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
                <span>Choisir un profil métier</span>
              </Link>
            </nav>
          ) : (
            /* Menus regroupant les 13 rubriques obligatoires */
            <nav
              aria-label="Navigation connectée AGRO"
              className="hidden h-full items-center gap-0.5 xl:flex"
            >
              {AUTHENTICATED_NAV_GROUPS.map((group) => {
                const hasDropdown = Array.isArray(group.sections);
                const isOpen = openPanel === group.id;

                if (!hasDropdown) {
                  if (isLive) {
                    return (
                      <button
                        key={group.id}
                        type="button"
                        disabled
                        aria-disabled="true"
                        title="Bientôt disponible"
                        className="inline-flex h-11 cursor-not-allowed select-none items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-left text-[#94A3B8]"
                      >
                        <NavIcon
                          name={group.icon}
                          className="h-4 w-4 shrink-0 text-[#94A3B8]"
                        />
                        <span className="flex flex-col items-start justify-center leading-none">
                          <span className="text-[13px] font-medium text-[#64748B]">
                            {group.label}
                          </span>
                          <span className="mt-0.5 text-[10px] font-medium text-[#94A3B8]">
                            Bientôt disponible
                          </span>
                        </span>
                      </button>
                    );
                  }

                  return (
                    <button
                      key={group.id}
                      type="button"
                      aria-disabled="true"
                      className={`relative inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-[13.5px] font-semibold text-[#0B4D22] ${FOCUS}`}
                    >
                      <NavIcon name={group.icon} className="h-4 w-4 text-[#15803D]" />
                      <span>{group.label}</span>
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3 -bottom-[16px] h-[2px] rounded-full bg-[#15803D]"
                      />
                    </button>
                  );
                }

                return (
                  <div key={group.id} className="relative">
                    <button
                      ref={(el) => {
                        triggerRefs.current[group.id] = el;
                      }}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`auth-menu-${group.id}`}
                      onClick={() => toggle(group.id)}
                      className={`relative inline-flex h-10 cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-3 text-[13.5px] font-medium transition-colors duration-150 ${FOCUS} ${
                        isOpen
                          ? 'bg-[#F8FAFC] text-[#0B4D22]'
                          : 'text-[#172B20] hover:bg-[#F8FAFC] hover:text-[#0B4D22]'
                      }`}
                    >
                      <span>{group.label}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-[#64748B] transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-[#15803D]' : ''
                        }`}
                        aria-hidden="true"
                      />
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-3 -bottom-[16px] h-[2px] rounded-full bg-[#15803D] transition-opacity duration-150 ${
                          isOpen ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    </button>

                    {isOpen ? (
                      <div
                        id={`auth-menu-${group.id}`}
                        className={`absolute left-0 top-[56px] z-50 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_16px_38px_-14px_rgba(11,77,34,0.16)] ${
                          group.sections.length > 1 ? 'w-[500px]' : 'w-[300px]'
                        }`}
                      >
                        <div
                          className={
                            group.sections.length > 1
                              ? 'grid grid-cols-2 gap-5'
                              : 'space-y-3'
                          }
                        >
                          {group.sections.map((section) => (
                            <div key={section.id}>
                              <div className="mb-2 flex items-center gap-2 border-b border-[#E2E8F0] pb-2">
                                <NavIcon
                                  name={section.icon}
                                  className="h-4 w-4 text-[#15803D]"
                                />
                                <h3 className="text-[13px] font-semibold text-[#172B20]">
                                  {section.title}
                                </h3>
                              </div>
                              <ul className="space-y-1">
                                {section.items.map((label) => (
                                  <li
                                    key={label}
                                    className="rounded-md px-2 py-1.5 text-[13px] text-[#64748B]"
                                  >
                                    {label}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>

                        {showPreviewNotes && group.id === 'services-marche' ? (
                          <div className="mt-3 rounded-lg border border-dashed border-amber-300 bg-amber-50/70 px-3 py-2 text-[11.5px] text-amber-900">
                            <span className="font-semibold">
                              *Facultatif (Doc 1 §3.2) :
                            </span>{' '}
                            {OPTIONAL_MODULES.map((m) => m.label).join(' · ')}
                          </div>
                        ) : null}

                        <p className="mt-3 border-t border-[#E2E8F0] pt-2.5 text-[11.5px] font-medium text-[#94A3B8]">
                          {showPreviewNotes
                            ? 'Bientôt disponible · aperçu statique avant intégration Backend'
                            : 'Bientôt disponible'}
                        </p>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </nav>
          )}

          {/* Zone droite : utilitaires + identité / menu Profil */}
          <div className="hidden shrink-0 items-center gap-1 xl:flex">
            {isLive ? (
              /* En mode réel : visiblement désactivées tant que le Backend n'est pas intégré */
              <>
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  aria-label="Notifications — Bientôt disponible"
                  title="Notifications — Bientôt disponible"
                  className="inline-flex h-9 w-9 cursor-not-allowed items-center justify-center rounded-lg text-[#94A3B8]"
                >
                  <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  aria-label="Messagerie — Bientôt disponible"
                  title="Messagerie — Bientôt disponible"
                  className="inline-flex h-9 w-9 cursor-not-allowed items-center justify-center rounded-lg text-[#94A3B8]"
                >
                  <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  aria-label="Aide — Bientôt disponible"
                  title="Aide — Bientôt disponible"
                  className="inline-flex h-9 w-9 cursor-not-allowed items-center justify-center rounded-lg text-[#94A3B8]"
                >
                  <HelpCircle className="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
              </>
            ) : (
              /* En mode aperçu (/apercu-navigation) : popovers de démonstration conservés */
              <>
                <div className="relative">
                  <button
                    ref={(el) => {
                      triggerRefs.current.notifications = el;
                    }}
                    type="button"
                    aria-expanded={openPanel === 'notifications'}
                    aria-label="Notifications et rappels"
                    onClick={() => toggle('notifications')}
                    className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#172B20] ${FOCUS} ${
                      openPanel === 'notifications'
                        ? 'bg-[#F8FAFC] text-[#0B4D22]'
                        : ''
                    }`}
                  >
                    <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
                  </button>
                  {openPanel === 'notifications' ? (
                    <div className="absolute right-0 top-[54px] z-50 w-[300px] rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_16px_38px_-14px_rgba(11,77,34,0.16)]">
                      <div className="flex items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-2">
                        <h3 className="text-[13.5px] font-semibold text-[#172B20]">
                          {NOTIFICATIONS_MENU.title}
                        </h3>
                        <span className="text-[11px] text-[#94A3B8]">
                          Bientôt disponible
                        </span>
                      </div>
                      <ul className="mt-2 space-y-1.5 text-[13px] text-[#64748B]">
                        {NOTIFICATIONS_MENU.items.map((label) => (
                          <li key={label} className="rounded-lg bg-[#F8FAFC] px-2.5 py-2">
                            {label}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>

                <div className="relative">
                  <button
                    ref={(el) => {
                      triggerRefs.current.messagerie = el;
                    }}
                    type="button"
                    aria-expanded={openPanel === 'messagerie'}
                    aria-label="Messagerie intégrée"
                    onClick={() => toggle('messagerie')}
                    className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#172B20] ${FOCUS} ${
                      openPanel === 'messagerie'
                        ? 'bg-[#F8FAFC] text-[#0B4D22]'
                        : ''
                    }`}
                  >
                    <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
                  </button>
                  {openPanel === 'messagerie' ? (
                    <div className="absolute right-0 top-[54px] z-50 w-[290px] rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_16px_38px_-14px_rgba(11,77,34,0.16)]">
                      <div className="flex items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-2">
                        <h3 className="text-[13.5px] font-semibold text-[#172B20]">
                          {MESSAGES_MENU.title}
                        </h3>
                        <span className="text-[11px] text-[#94A3B8]">
                          Bientôt disponible
                        </span>
                      </div>
                      <ul className="mt-2 space-y-1.5 text-[13px] text-[#64748B]">
                        {MESSAGES_MENU.items.map((label) => (
                          <li key={label} className="rounded-lg bg-[#F8FAFC] px-2.5 py-2">
                            {label}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>

                <div className="relative">
                  <button
                    ref={(el) => {
                      triggerRefs.current.aide = el;
                    }}
                    type="button"
                    aria-expanded={openPanel === 'aide'}
                    onClick={() => toggle('aide')}
                    className={`inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-[13px] font-medium text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#172B20] ${FOCUS} ${
                      openPanel === 'aide' ? 'bg-[#F8FAFC] text-[#0B4D22]' : ''
                    }`}
                  >
                    <HelpCircle className="h-[17px] w-[17px]" aria-hidden="true" />
                    <span>Aide</span>
                  </button>
                  {openPanel === 'aide' ? (
                    <div className="absolute right-0 top-[54px] z-50 w-[270px] rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_16px_38px_-14px_rgba(11,77,34,0.16)]">
                      <h3 className="border-b border-[#E2E8F0] pb-2 text-[13.5px] font-semibold text-[#172B20]">
                        {HELP_MENU.title}
                      </h3>
                      <ul className="mt-2 space-y-1 text-[13px] text-[#64748B]">
                        {HELP_MENU.items.map((item) => (
                          <li
                            key={item.label}
                            className="flex items-baseline justify-between gap-2 rounded-md px-2 py-1.5"
                          >
                            <span>{item.label}</span>
                            <span className="shrink-0 text-[11px] text-[#94A3B8]">
                              Bientôt
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </>
            )}

            <span
              aria-hidden="true"
              className="mx-1.5 h-6 w-px shrink-0 bg-[#E2E8F0]"
            />

            {/* Bouton & Menu Profil */}
            <div
              className="relative"
              onKeyDown={openPanel === 'profil' ? handleProfileKeyDown : undefined}
            >
              <button
                ref={(el) => {
                  triggerRefs.current.profil = el;
                }}
                type="button"
                aria-expanded={openPanel === 'profil'}
                aria-controls="auth-menu-profil"
                aria-label={
                  summary
                    ? `Profil de ${summary.displayName} — ${summary.statusText}${
                        summary.isAdmin ? ` — ${summary.roleLabel}` : ''
                      }`
                    : 'Profil'
                }
                onClick={() => toggle('profil')}
                className={`inline-flex h-11 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-lg border px-2 transition-colors duration-150 ${FOCUS} ${
                  openPanel === 'profil'
                    ? 'border-[#E2E8F0] bg-[#F8FAFC]'
                    : 'border-transparent bg-white hover:border-[#E2E8F0] hover:bg-[#F8FAFC]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0B4D22] text-[12px] font-semibold text-white"
                >
                  {summary ? summary.initial : 'M'}
                </span>
                {summary ? (
                  <span className="min-w-0 text-left leading-tight">
                    <span className="flex items-center gap-1">
                      <span className="max-w-[112px] truncate text-[13px] font-semibold text-[#172B20]">
                        {summary.shortName}
                      </span>
                      {summary.isAdmin ? (
                        <ShieldCheck
                          className="h-3.5 w-3.5 shrink-0 text-[#0B4D22]"
                          aria-hidden="true"
                        />
                      ) : null}
                    </span>
                    <span className="block max-w-[120px] truncate text-[11px] font-medium text-[#64748B]">
                      {summary.compactProfileLabel}
                    </span>
                  </span>
                ) : (
                  <span className="text-[13.5px] font-semibold text-[#172B20]">
                    Profil
                  </span>
                )}
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-[#64748B] transition-transform duration-150 ${
                    openPanel === 'profil' ? 'rotate-180 text-[#15803D]' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openPanel === 'profil' ? (
                <div
                  ref={profilePanelRef}
                  id="auth-menu-profil"
                  className="absolute right-0 top-[56px] z-50 w-[320px] overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-[0_16px_38px_-14px_rgba(11,77,34,0.16)]"
                >
                  {isLive && summary && groupedProfileItems ? (
                    <>
                      {/* 1. Identité */}
                      <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3.5">
                        <div className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0B4D22] text-[14px] font-semibold text-white"
                          >
                            {summary.initial}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[14px] font-semibold text-[#172B20]">
                              {summary.displayName}
                            </p>
                            {summary.email ? (
                              <p className="truncate text-[12px] text-[#64748B]">
                                {summary.email}
                              </p>
                            ) : null}
                            <p
                              className={`mt-1 text-[12px] font-medium ${
                                summary.activeProfileLabel
                                  ? 'text-[#15803D]'
                                  : 'text-[#64748B]'
                              }`}
                            >
                              {summary.statusText}
                            </p>
                          </div>
                        </div>
                        {summary.isAdmin ? (
                          <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2">
                            <ShieldCheck
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0B4D22]"
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="text-[11.5px] font-semibold text-[#172B20]">
                                Rôle du compte : {summary.roleLabel}
                              </p>
                              <p className="text-[11px] text-[#64748B]">
                                {summary.roleDescription}
                              </p>
                            </div>
                          </div>
                        ) : null}
                      </div>

                      {/* 2. Compte */}
                      <div className="px-2 py-2">
                        <p className="px-2.5 pb-1 text-[11px] font-semibold text-[#64748B]">
                          Compte
                        </p>
                        <ul className="space-y-0.5">
                          {groupedProfileItems.accountItems.map((item) => (
                            <li key={item.id}>
                              <ProfileActionRow
                                item={item}
                                onNavigate={() => setOpenPanel(null)}
                              />
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* 3. Gestion des profils */}
                      {groupedProfileItems.profileMgmtItems.length > 0 ? (
                        <div className="border-t border-[#E2E8F0] px-2 py-2">
                          <p className="px-2.5 pb-1 text-[11px] font-semibold text-[#64748B]">
                            Gestion des profils
                          </p>
                          <ul className="space-y-0.5">
                            {groupedProfileItems.profileMgmtItems.map((item) => (
                              <li key={item.id}>
                                <ProfileActionRow
                                  item={item}
                                  onNavigate={() => setOpenPanel(null)}
                                />
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}

                      {/* 4. Fonctionnalités à venir */}
                      <div className="border-t border-[#E2E8F0] px-2 py-2">
                        <p className="px-2.5 pb-1 text-[11px] font-semibold text-[#64748B]">
                          Fonctionnalités à venir
                        </p>
                        <ul className="space-y-0.5">
                          {groupedProfileItems.upcomingItems.map((item) => (
                            <li key={item.id}>
                              <ProfileActionRow item={item} />
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* 5. Session */}
                      <div className="border-t border-[#E2E8F0] bg-[#F8FAFC]/70 px-2 py-2">
                        <p className="px-2.5 pb-1 text-[11px] font-semibold text-[#64748B]">
                          Session
                        </p>
                        {authState.logoutError ? (
                          <div
                            role="alert"
                            className="mx-2 mb-1.5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[12px] text-red-800"
                          >
                            <AlertCircle
                              className="mt-0.5 h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{authState.logoutError}</span>
                          </div>
                        ) : null}
                        <button
                          type="button"
                          disabled={authState.isLoggingOut}
                          onClick={() => void handleLogoutClick()}
                          className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13.5px] font-semibold text-[#B91C1C] transition-colors duration-150 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS}`}
                        >
                          <LogOut
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span>
                            {authState.isLoggingOut
                              ? 'Déconnexion en cours...'
                              : 'Se déconnecter'}
                          </span>
                        </button>
                      </div>
                    </>
                  ) : (
                    /* Aperçu statique (/apercu-navigation) */
                    <div className="p-2">
                      <div className="border-b border-[#E2E8F0] px-3 py-2">
                        <p className="text-[13.5px] font-semibold text-[#172B20]">
                          Exemple de compte membre
                        </p>
                        <p className="text-[11.5px] text-[#64748B]">
                          Aperçu statique · aucun profil actif
                        </p>
                      </div>
                      <ul className="py-1">
                        {PROFILE_MENU_ITEMS.map((item) => {
                          const row = (
                            <>
                              <NavIcon
                                name={item.icon}
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="flex items-baseline justify-between gap-2">
                                  <span className="text-[13.5px] font-semibold text-[#172B20]">
                                    {item.label}
                                  </span>
                                  {item.status === 'soon' ? (
                                    <span className="shrink-0 text-[10.5px] text-[#94A3B8]">
                                      Bientôt
                                    </span>
                                  ) : null}
                                </span>
                                <span className="block text-[12px] text-[#64748B]">
                                  {item.description}
                                </span>
                              </span>
                            </>
                          );

                          if (item.to) {
                            return (
                              <li key={item.id}>
                                <Link
                                  to={item.to}
                                  onClick={() => setOpenPanel(null)}
                                  className={`flex items-start gap-2.5 rounded-lg px-3 py-2 transition-colors hover:bg-[#F8FAFC] ${FOCUS}`}
                                >
                                  {row}
                                </Link>
                              </li>
                            );
                          }

                          return (
                            <li key={item.id}>
                              <div
                                aria-disabled="true"
                                className="flex items-start gap-2.5 rounded-lg px-3 py-2 opacity-80"
                              >
                                {row}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>

          {/* Bouton tiroir mobile (< xl) */}
          <button
            ref={mobileToggleRef}
            type="button"
            aria-expanded={mobileOpen}
            aria-label={
              mobileOpen
                ? 'Fermer le menu connecté'
                : 'Ouvrir le menu connecté'
            }
            onClick={() => setMobileOpen((open) => !open)}
            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#172B20] transition-colors hover:bg-[#F8FAFC] xl:hidden ${FOCUS}`}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Tiroir mobile structuré pleine hauteur */}
      {mobileOpen ? (
        <div
          className={
            embedded
              ? 'mt-2 rounded-xl border border-[#E2E8F0] bg-white p-3 xl:hidden'
              : 'fixed inset-0 top-16 z-40 flex justify-end xl:hidden'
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
            aria-label={
              isSimpleUserMode
                ? 'Menu mobile utilisateur simple AGRO'
                : 'Menu mobile connecté AGRO'
            }
            className={
              embedded
                ? 'w-full'
                : 'relative z-10 flex h-full w-full max-w-[420px] flex-col border-l border-[#E2E8F0] bg-white shadow-xl'
            }
          >
            {/* En-tête identité utilisateur */}
            <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-4">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0B4D22] text-[14px] font-semibold text-white"
                >
                  {summary ? summary.initial : 'M'}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] font-semibold text-[#172B20]">
                    {summary ? summary.displayName : 'Membre AGRO (aperçu)'}
                  </p>
                  {summary?.email ? (
                    <p className="truncate text-[12px] text-[#64748B]">
                      {summary.email}
                    </p>
                  ) : null}
                  <p
                    className={`mt-1 text-[12px] font-medium ${
                      summary?.activeProfileLabel
                        ? 'text-[#15803D]'
                        : 'text-[#64748B]'
                    }`}
                  >
                    {summary
                      ? summary.statusText
                      : '13 rubriques · mode statique'}
                  </p>
                </div>
              </div>
              {summary?.isAdmin ? (
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0B4D22]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-[#172B20]">
                      Rôle du compte : {summary.roleLabel}
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {summary.roleDescription}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Corps défilable structuré */}
            <div
              className={
                embedded
                  ? 'space-y-3 py-3'
                  : 'flex-1 space-y-4 overflow-y-auto px-3 py-3'
              }
            >
              {isLive && groupedProfileItems ? (
                <>
                  <section aria-label="Compte">
                    <p className="px-3 pb-1 text-[11px] font-semibold text-[#64748B]">
                      Compte
                    </p>
                    <ul className="space-y-0.5">
                      <li>
                        <Link
                          to="/"
                          onClick={() => setMobileOpen(false)}
                          className={`flex min-h-[48px] items-center gap-3 rounded-lg px-3 text-[14.5px] font-semibold text-[#172B20] transition-colors hover:bg-[#F8FAFC] ${FOCUS}`}
                        >
                          <Home
                            className="h-[18px] w-[18px] text-[#15803D]"
                            aria-hidden="true"
                          />
                          <span>Accueil</span>
                        </Link>
                      </li>
                      {groupedProfileItems.accountItems.map((item) => (
                        <li key={item.id}>
                          <ProfileActionRow
                            item={item}
                            isMobile
                            onNavigate={() => setMobileOpen(false)}
                          />
                        </li>
                      ))}
                    </ul>
                  </section>

                  {groupedProfileItems.profileMgmtItems.length > 0 ? (
                    <section
                      aria-label="Gestion des profils"
                      className="border-t border-[#E2E8F0] pt-3"
                    >
                      <p className="px-3 pb-1 text-[11px] font-semibold text-[#64748B]">
                        Gestion des profils
                      </p>
                      <ul className="space-y-0.5">
                        {groupedProfileItems.profileMgmtItems.map((item) => (
                          <li key={item.id}>
                            <ProfileActionRow
                              item={item}
                              isMobile
                              onNavigate={() => setMobileOpen(false)}
                            />
                          </li>
                        ))}
                      </ul>
                    </section>
                  ) : null}
                </>
              ) : null}

              <section
                aria-label="Rubriques à venir"
                className={isLive ? 'border-t border-[#E2E8F0] pt-3' : ''}
              >
                {isLive ? (
                  <p className="px-3 pb-1.5 text-[11px] font-semibold text-[#64748B]">
                    Rubriques à venir
                  </p>
                ) : null}
                <ul className="space-y-1.5">
                  {isSimpleUserMode
                    ? simpleUserSections.map((section) => {
                        const expanded = mobileAccordion === section.id;
                        return (
                          <li
                            key={section.id}
                            className="rounded-lg border border-[#E2E8F0] bg-white"
                          >
                            <button
                              type="button"
                              aria-expanded={expanded}
                              onClick={() =>
                                setMobileAccordion((current) =>
                                  current === section.id ? null : section.id,
                                )
                              }
                              className={`flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 text-[14.5px] font-medium text-[#172B20] hover:bg-[#F8FAFC] ${FOCUS}`}
                            >
                              <span className="flex items-center gap-3">
                                <NavIcon
                                  name={section.icon}
                                  className="h-[18px] w-[18px] text-[#64748B]"
                                />
                                <span>{section.label}</span>
                              </span>
                              <ChevronDown
                                className={`h-4 w-4 text-[#64748B] transition-transform duration-150 ${
                                  expanded ? 'rotate-180' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </button>
                            {expanded ? (
                              <ul className="space-y-1 border-t border-[#E2E8F0] px-3 py-2 text-[13px] text-[#64748B]">
                                {section.items.map((sub) => (
                                  <li
                                    key={sub.id}
                                    aria-disabled="true"
                                    className="flex items-center justify-between gap-2 py-1"
                                  >
                                    <span className="min-w-0 truncate">{sub.label}</span>
                                    <span className="shrink-0 text-[11px] text-[#94A3B8]">
                                      Bientôt disponible
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                          </li>
                        );
                      })
                    : AUTHENTICATED_NAV_GROUPS.map((group) => {
                        const hasDropdown = Array.isArray(group.sections);
                        const expanded = mobileAccordion === group.id;

                        if (!hasDropdown) {
                          return (
                            <li key={group.id}>
                              <div
                                aria-disabled="true"
                                className="flex min-h-[46px] items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-[14px] font-medium text-[#64748B]"
                              >
                                <span className="flex items-center gap-3">
                                  <NavIcon
                                    name={group.icon}
                                    className="h-[18px] w-[18px] text-[#94A3B8]"
                                  />
                                  <span>{group.label}</span>
                                </span>
                                {isLive ? (
                                  <span className="shrink-0 text-[11px] font-medium text-[#94A3B8]">
                                    Bientôt disponible
                                  </span>
                                ) : null}
                              </div>
                            </li>
                          );
                        }

                        return (
                          <li
                            key={group.id}
                            className="rounded-lg border border-[#E2E8F0] bg-white"
                          >
                            <button
                              type="button"
                              aria-expanded={expanded}
                              onClick={() =>
                                setMobileAccordion((current) =>
                                  current === group.id ? null : group.id,
                                )
                              }
                              className={`flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 text-[14.5px] font-medium text-[#172B20] hover:bg-[#F8FAFC] ${FOCUS}`}
                            >
                              <span className="flex items-center gap-3">
                                <NavIcon
                                  name={group.icon}
                                  className="h-[18px] w-[18px] text-[#15803D]"
                                />
                                <span>{group.label}</span>
                              </span>
                              <ChevronDown
                                className={`h-4 w-4 text-[#64748B] transition-transform duration-150 ${
                                  expanded ? 'rotate-180 text-[#15803D]' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </button>
                            {expanded ? (
                              <div className="space-y-2.5 border-t border-[#E2E8F0] px-3.5 py-2.5">
                                {group.sections.map((section) => (
                                  <div key={section.id}>
                                    <div className="flex items-baseline justify-between gap-2">
                                      <p className="text-[12.5px] font-semibold text-[#172B20]">
                                        {section.title}
                                      </p>
                                      {isLive ? (
                                        <span className="shrink-0 text-[10.5px] text-[#94A3B8]">
                                          Bientôt disponible
                                        </span>
                                      ) : null}
                                    </div>
                                    <ul className="mt-1 space-y-1 pl-2 text-[13px] text-[#64748B]">
                                      {section.items.map((label) => (
                                        <li key={label}>{label}</li>
                                      ))}
                                    </ul>
                                  </div>
                                ))}
                              </div>
                            ) : null}
                          </li>
                        );
                      })}
                </ul>
              </section>

              {isLive && groupedProfileItems ? (
                <section
                  aria-label="Paramètres et assistance à venir"
                  className="border-t border-[#E2E8F0] pt-3"
                >
                  <p className="px-3 pb-1 text-[11px] font-semibold text-[#64748B]">
                    Fonctionnalités à venir
                  </p>
                  <ul className="space-y-0.5">
                    {groupedProfileItems.upcomingItems.map((item) => (
                      <li key={item.id}>
                        <ProfileActionRow item={item} isMobile />
                      </li>
                    ))}
                    <li
                      aria-disabled="true"
                      className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg px-3 text-[14px] text-[#64748B]"
                    >
                      <span>Notifications &amp; Messagerie</span>
                      <span className="shrink-0 text-[11px] font-medium text-[#94A3B8]">
                        Bientôt disponible
                      </span>
                    </li>
                    <li
                      aria-disabled="true"
                      className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg px-3 text-[14px] text-[#64748B]"
                    >
                      <span>Aide &amp; Support</span>
                      <span className="shrink-0 text-[11px] font-medium text-[#94A3B8]">
                        Bientôt disponible
                      </span>
                    </li>
                  </ul>
                </section>
              ) : (
                <ul className="space-y-1 border-t border-[#E2E8F0] pt-2">
                  <li className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg px-3 text-[13.5px] text-[#64748B]">
                    <span>Paramètres (Langue, Vocal, Hors ligne, 2FA)</span>
                    <span className="shrink-0 text-[11px] text-[#94A3B8]">
                      Bientôt
                    </span>
                  </li>
                  <li className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg px-3 text-[13.5px] text-[#64748B]">
                    <span>Aide &amp; Support</span>
                    <span className="shrink-0 text-[11px] text-[#94A3B8]">
                      Bientôt
                    </span>
                  </li>
                </ul>
              )}

              {showPreviewNotes ? (
                <div className="rounded-lg border border-dashed border-amber-300 bg-amber-50/70 px-3 py-2 text-[11.5px] text-amber-900">
                  Facultatif : {OPTIONAL_MODULES.map((m) => m.label).join(' · ')}
                </div>
              ) : null}
            </div>

            {/* Pied fixe de session */}
            {isLive ? (
              <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
                {authState.logoutError ? (
                  <div
                    role="alert"
                    className="mb-2.5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-800"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{authState.logoutError}</span>
                  </div>
                ) : null}
                <button
                  type="button"
                  disabled={authState.isLoggingOut}
                  onClick={() => void handleLogoutClick()}
                  className={`flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-[14.5px] font-semibold text-[#B91C1C] transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS}`}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {authState.isLoggingOut
                      ? 'Déconnexion en cours...'
                      : 'Se déconnecter'}
                  </span>
                </button>
              </div>
            ) : null}
          </nav>
        </div>
      ) : null}

      {/* Barre de navigation basse mobile (5 onglets, zones de sécurité) */}
      {!embedded ? (
        <nav
          aria-label="Barre d'accès rapide mobile"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E8F0] bg-white pb-[env(safe-area-inset-bottom)] xl:hidden"
        >
          <ul className="grid grid-cols-5">
            {MOBILE_BOTTOM_TABS.map((tab) => {
              if (isLive) {
                const targetTo =
                  tab.id === 'accueil'
                    ? '/'
                    : tab.id === 'profil'
                      ? '/compte'
                      : null;

                if (targetTo) {
                  const isCurrent = pathname === targetTo;
                  return (
                    <li key={tab.id}>
                      <Link
                        to={targetTo}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={`relative flex min-h-[60px] w-full flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors duration-150 ${FOCUS} ${
                          isCurrent
                            ? 'text-[#0B4D22]'
                            : 'text-[#64748B] hover:text-[#172B20]'
                        }`}
                      >
                        {isCurrent ? (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-4 top-0 h-[2px] rounded-b-full bg-[#15803D]"
                          />
                        ) : null}
                        <NavIcon name={tab.icon} className="h-5 w-5" />
                        <span>{tab.label}</span>
                      </Link>
                    </li>
                  );
                }

                return (
                  <li key={tab.id}>
                    <div
                      aria-disabled="true"
                      title={`${tab.label} — Bientôt disponible`}
                      className="flex min-h-[60px] w-full flex-col items-center justify-center gap-1 text-[11px] font-medium text-[#94A3B8]"
                    >
                      <NavIcon name={tab.icon} className="h-5 w-5" />
                      <span>{tab.label}</span>
                      <span className="sr-only"> — Bientôt disponible</span>
                    </div>
                  </li>
                );
              }

              const active = activeBottomTab === tab.id;
              return (
                <li key={tab.id}>
                  <button
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setActiveBottomTab(tab.id)}
                    className={`relative flex min-h-[60px] w-full cursor-pointer flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors duration-150 ${FOCUS} ${
                      active ? 'text-[#0B4D22]' : 'text-[#64748B]'
                    }`}
                  >
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-4 top-0 h-[2px] rounded-b-full bg-[#15803D]"
                      />
                    ) : null}
                    <NavIcon name={tab.icon} className="h-5 w-5" />
                    <span>{tab.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
