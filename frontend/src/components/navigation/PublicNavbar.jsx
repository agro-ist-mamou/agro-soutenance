import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  ArrowLeftRight,
  Award,
  BookOpen,
  CalendarDays,
  ChevronDown,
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
} from 'lucide-react';
import logoUrl from '@/assets/images/logo-agro.png';
import { ICONS, NAV_ITEMS, SERVICES } from './navItems.js';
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
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F8F1]';
const TAB = `relative inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${FOCUS}`;
const DESKTOP = 'h-10 px-2.5 text-[13.5px] min-[1400px]:px-3 min-[1400px]:text-[14px]';
const MOBILE = 'w-full min-h-[48px] gap-3 px-4 text-[15px] rounded-xl';

function SolidIcon({
  name,
  className = 'h-4 w-4 min-[1520px]:h-[18px] min-[1520px]:w-[18px]',
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
      fillRule="evenodd"
      className={`shrink-0 ${className}`}
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

function LucideNavIcon({ name, className = 'h-4 w-4 shrink-0' }) {
  const Icon = ICON_MAP[name] ?? LayoutGrid;
  return <Icon className={className} aria-hidden="true" />;
}

function ServiceImageList({ id, className, onSelect }) {
  return (
    <ul id={id} aria-label="Nos services" className={className}>
      {SERVICES.map((service) => (
        <li key={service.title} className="border-b border-[#E3DED0] last:border-0">
          <Link
            to={service.to}
            onClick={() => onSelect(service.to)}
            className={`flex w-full items-center gap-3.5 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-[#E4EFE5] ${FOCUS}`}
          >
            <img
              src={service.image}
              alt=""
              referrerPolicy="no-referrer"
              className="h-[50px] w-16 shrink-0 rounded-lg bg-emerald-950/10 object-cover ring-1 ring-[#C6D8C7]"
            />
            <span>
              <span className="block text-[14.5px] font-bold text-[#064B2E]">
                {service.title}
              </span>
              <span className="mt-0.5 block text-[12.5px] leading-[17px] text-[#45534B]">
                {service.text}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function PublicNavbar({
  embedded = false,
  initialOpenMenu = null,
  showPreviewNotes = embedded,
}) {
  const { pathname, hash } = useLocation();
  const [openMenu, setOpenMenu] = useState(initialOpenMenu);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState('services');
  const [scrolled, setScrolled] = useState(false);
  const rootRef = useRef(null);
  const triggerRefs = useRef({});
  const mobileToggleRef = useRef(null);
  const prevPathnameRef = useRef(pathname);

  useEffect(() => {
    if (embedded) return undefined;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [embedded]);

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      setOpenMenu(null);
      setMobileOpen(false);
    }
  }, [pathname]);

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
        setMobileOpen(false);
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
    const desktop = window.matchMedia('(min-width: 1280px)');
    const handleResize = () => {
      if (desktop.matches) setMobileOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    desktop.addEventListener('change', handleResize);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      desktop.removeEventListener('change', handleResize);
    };
  }, [openMenu, mobileOpen]);

  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  const handleNavClick = (to) => {
    closeAll();
    if (!to) return;
    if (to === '/' && pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (to.startsWith('/#') && pathname === '/') {
      const target = document.getElementById(to.slice(2));
      if (target) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    }
  };

  const headerClass = embedded
    ? 'relative w-full'
    : 'fixed inset-x-0 top-0 z-40';

  const pillContainerClass = embedded
    ? 'w-full'
    : 'px-3 pt-2.5 sm:px-5 sm:pt-3';

  const pillClass = `mx-auto flex h-[62px] w-full max-w-[1440px] items-center justify-between gap-2 rounded-full border bg-[#F7F8F1]/96 px-4 backdrop-blur-md transition-all duration-200 sm:h-[66px] sm:px-5 xl:px-6 ${
    scrolled && !embedded
      ? 'border-[#B4CEB5] shadow-[0_14px_34px_-10px_rgba(2,61,37,0.34)]'
      : 'border-[#CFE0CF] shadow-[0_12px_30px_-10px_rgba(2,61,37,0.26)]'
  }`;

  const renderActions = (mobile) => {
    const size = mobile
      ? `${MOBILE} justify-center rounded-full border`
      : 'h-10 rounded-full px-3.5 text-[13px] min-[1400px]:px-4 min-[1400px]:text-[13.5px]';
    const isLogin = pathname === '/login';
    const isRegister = pathname === '/register';

    return (
      <>
        <Link
          to="/login"
          onClick={closeAll}
          aria-current={isLogin ? 'page' : undefined}
          className={`${TAB} ${size} border text-[#064B2E] ${
            isLogin
              ? 'border-[#138A4B] bg-[#DCEFE0]'
              : 'border-[#138A4B]/35 bg-[#EEF6EC] hover:bg-[#DCEFE0]'
          }`}
        >
          <SolidIcon name="user" className="h-[14px] w-[14px]" />
          <span>Connexion</span>
        </Link>
        <Link
          to="/register"
          onClick={closeAll}
          aria-current={isRegister ? 'page' : undefined}
          className={`${TAB} ${size} border border-transparent text-[#F7F8F1] shadow-[0_8px_18px_-8px_rgba(2,61,37,0.55)] hover:bg-[#023D25] ${
            isRegister
              ? 'bg-[#023D25] ring-2 ring-[#E6C84A] ring-offset-2 ring-offset-[#F7F8F1]'
              : 'bg-[#064B2E]'
          }`}
        >
          <SolidIcon name="userAdd" className="h-[14px] w-[14px]" />
          <span>Créer un compte</span>
        </Link>
      </>
    );
  };

  /* Mode aperçu (/apercu-navigation) : conserve les 4 rubriques schématisées + annotations */
  if (showPreviewNotes) {
    return (
      <header ref={rootRef} className={embedded ? headerClass : 'fixed inset-x-0 top-0 z-40 px-3 pt-2.5 sm:px-5 sm:pt-3'}>
        <div className={pillClass}>
          <div className="flex shrink-0 items-center">
            <Link to="/" onClick={closeAll} className={`inline-flex items-center rounded ${FOCUS}`}>
              <img
                src={logoUrl}
                alt="AGRO — Accueil"
                className="h-[44px] w-auto object-contain sm:h-[50px]"
              />
            </Link>
          </div>

          <nav aria-label="Navigation publique AGRO" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {PUBLIC_NAV_ITEMS.map((item) => {
                const hasDropdown = Array.isArray(item.items);
                const isOpen = openMenu === item.id;
                if (!hasDropdown) {
                  return (
                    <li key={item.id}>
                      <Link
                        to={item.to}
                        onClick={closeAll}
                        className={`${TAB} h-11 rounded-full px-3.5 text-[14px] text-[#1E3325] hover:bg-[#E4EFE5] hover:text-[#064B2E]`}
                      >
                        <LucideNavIcon name={item.icon} />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                }
                return (
                  <li key={item.id} className="relative">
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
                      className={`${TAB} h-11 rounded-full px-3.5 text-[14px] ${
                        isOpen
                          ? 'bg-[#064B2E] text-[#F7F8F1]'
                          : 'text-[#1E3325] hover:bg-[#E4EFE5] hover:text-[#064B2E]'
                      }`}
                    >
                      <LucideNavIcon name={item.icon} />
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-[#E6C84A]' : 'text-[#4B6352]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen ? (
                      <div
                        id={`public-menu-${item.id}`}
                        className="absolute left-0 top-[54px] z-50 w-[420px] rounded-2xl border border-[#C6D8C7] bg-[#F7F8F1] p-3.5 shadow-[0_18px_40px_-14px_rgba(2,61,37,0.28)]"
                      >
                        <ul className="space-y-1">
                          {item.items.map((sub) => (
                            <li
                              key={sub.id}
                              className="flex items-start gap-3 rounded-lg px-2.5 py-2 hover:bg-[#E4EFE5]"
                            >
                              <LucideNavIcon
                                name={sub.icon}
                                className="mt-0.5 h-4 w-4 text-[#138A4B]"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-[13.5px] font-semibold text-[#10261A]">
                                  {sub.label}
                                </p>
                                <p className="text-[12px] text-slate-600">
                                  {sub.description}
                                </p>
                                {sub.status === 'soon' ? (
                                  <span className="text-[11px] font-medium text-slate-400">
                                    Bientôt disponible
                                  </span>
                                ) : null}
                              </div>
                            </li>
                          ))}
                        </ul>
                        {item.id === 'services' ? (
                          <div className="mt-3 rounded-lg border border-dashed border-amber-300 bg-amber-50/70 px-3 py-2 text-[12px] text-amber-900">
                            <span className="font-semibold">
                              Évolutif (facultatif) :
                            </span>{' '}
                            {OPTIONAL_MODULES.map((mod) => mod.label).join(' · ')}
                          </div>
                        ) : null}
                        {item.accessNote ? (
                          <p className="mt-2.5 border-t border-slate-100 pt-2 text-[12px] text-amber-800">
                            {item.accessNote}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hidden shrink-0 items-center gap-2 xl:flex">
            <span
              aria-hidden="true"
              className="mr-1 h-10 w-px bg-[#138A4B]/45"
            />
            {renderActions(false)}
          </div>

          <button
            ref={mobileToggleRef}
            type="button"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setMobileOpen((open) => !open)}
            className={`inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#064B2E] text-white xl:hidden ${FOCUS}`}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-6 w-6"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path
                d={mobileOpen ? 'M6 6l12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'}
              />
            </svg>
          </button>
        </div>

        {mobileOpen ? (
          <nav
            aria-label="Navigation mobile publique"
            className="mx-auto mt-2 max-h-[calc(100dvh-104px)] max-w-[560px] overflow-y-auto rounded-3xl border border-[#C6D8C7] bg-[#F7F8F1] p-3 shadow-[0_18px_40px_-12px_rgba(2,61,37,0.3)] xl:hidden"
          >
            <ul className="space-y-1">
              {PUBLIC_NAV_ITEMS.map((item) => {
                const hasDropdown = Array.isArray(item.items);
                const expanded = mobileAccordion === item.id;
                if (!hasDropdown) {
                  return (
                    <li key={item.id}>
                      <Link
                        to={item.to}
                        onClick={closeAll}
                        className={`${TAB} ${MOBILE} text-[#064B2E] hover:bg-[#EAF6E6]`}
                      >
                        <LucideNavIcon name={item.icon} />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                }
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() =>
                        setMobileAccordion((cur) =>
                          cur === item.id ? null : item.id,
                        )
                      }
                      className={`${TAB} ${MOBILE} justify-between text-[#10261A] hover:bg-[#EAF6E6]`}
                    >
                      <span className="flex items-center gap-3">
                        <LucideNavIcon name={item.icon} />
                        <span>{item.label}</span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          expanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {expanded ? (
                      <ul className="space-y-1 px-4 pb-2">
                        {item.items.map((sub) => (
                          <li
                            key={sub.id}
                            className="flex items-center justify-between gap-2 py-1.5 text-[14px] text-slate-600"
                          >
                            <span>{sub.label}</span>
                            {sub.status === 'soon' ? (
                              <span className="text-[11px] text-slate-400">
                                Bientôt
                              </span>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 grid gap-2 border-t border-slate-200 pt-3">
              {renderActions(true)}
            </div>
          </nav>
        ) : null}
      </header>
    );
  }

  /* Mode réel : barre utilitaire fine (optionnelle) + barre flottante en pilule AGRO */
  const renderLiveItem = (item, mobile) => {
    const size = mobile ? MOBILE : DESKTOP;
    const content = (
      <>
        <SolidIcon name={item.icon} />
        <span>{item.label}</span>
      </>
    );

    if (item.to) {
      const isHashLink = item.to.startsWith('/#');
      const active = isHashLink
        ? pathname === '/' && hash === item.to.slice(1)
        : pathname === item.to && !hash;
      return (
        <Link
          to={item.to}
          onClick={() => handleNavClick(item.to)}
          aria-current={active ? 'page' : undefined}
          className={`${TAB} ${size} shrink-0 ${
            active
              ? 'bg-[#E3F3DE] text-[#064B2E]'
              : mobile
                ? 'text-[#16261B] hover:bg-[#E4EFE5]'
                : 'text-[#213328] hover:bg-[#EAF4E7] hover:text-[#064B2E]'
          }`}
        >
          {content}
          {active && !mobile ? (
            <span
              aria-hidden="true"
              className="absolute inset-x-3 bottom-1 h-[2.5px] rounded-full bg-[#138A4B]"
            />
          ) : null}
        </Link>
      );
    }

    if (item.hasMenu) {
      const isServicesOpen = openMenu === 'services';
      return (
        <button
          ref={(el) => {
            if (!mobile) triggerRefs.current.services = el;
          }}
          type="button"
          aria-expanded={isServicesOpen}
          aria-controls={mobile ? 'services-mobile' : 'services-desktop'}
          onClick={() =>
            setOpenMenu((current) => (current === 'services' ? null : 'services'))
          }
          className={`${TAB} ${size} ${
            isServicesOpen
              ? mobile
                ? 'bg-[#E3F3DE] text-[#064B2E]'
                : 'bg-[#064B2E] text-[#F7F8F1]'
              : mobile
                ? 'text-[#16261B] hover:bg-[#E4EFE5]'
                : 'text-[#213328] hover:bg-[#EAF4E7] hover:text-[#064B2E]'
          }`}
        >
          {content}
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
              isServicesOpen
                ? mobile
                  ? 'rotate-180 text-[#064B2E]'
                  : 'rotate-180 text-[#E6C84A]'
                : 'text-[#45534B]'
            }`}
            aria-hidden="true"
          />
        </button>
      );
    }

    return (
      <button
        type="button"
        aria-disabled="true"
        className={`${TAB} ${size} text-[#213328] hover:bg-[#EAF4E7] hover:text-[#064B2E]`}
      >
        {content}
      </button>
    );
  };

  return (
    <header ref={rootRef} className={headerClass}>
      <div className={pillContainerClass}>
        <div className={pillClass}>
          {/* Logo AGRO officiel + devise agricole */}
          <div className="flex shrink-0 items-center gap-2.5 min-[1400px]:gap-3">
            <Link to="/" onClick={() => handleNavClick('/')} className={`inline-flex items-center rounded ${FOCUS}`}>
              <img
                src={logoUrl}
                alt="AGRO — Accueil"
                className="h-[38px] w-auto object-contain sm:h-[42px]"
              />
            </Link>
            <span
              aria-hidden="true"
              className="hidden h-7 w-px bg-[#C6D8C7] min-[1400px]:block"
            />
            <span className="hidden text-[11.5px] font-medium italic leading-[1.18] text-[#064B2E] min-[1400px]:block">
              Ensemble pour une
              <span className="block">agriculture durable</span>
            </span>
          </div>

          {/* Navigation principale desktop */}
          <nav aria-label="Navigation principale" className="hidden xl:block">
            <ul className="flex items-center gap-0.5 min-[1400px]:gap-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.label} className="relative">
                  {renderLiveItem(item, false)}
                  {item.hasMenu && openMenu === 'services' ? (
                    <ServiceImageList
                      id="services-desktop"
                      onSelect={handleNavClick}
                      className="absolute left-0 top-[54px] z-50 max-h-[calc(100dvh-108px)] w-[360px] overflow-y-auto rounded-2xl border border-[#C6D8C7] bg-[#F7F8F1] px-2.5 py-2 shadow-[0_18px_40px_-14px_rgba(2,61,37,0.28)]"
                    />
                  ) : null}
                </li>
              ))}
            </ul>
          </nav>

          {/* Actions publiques */}
          <div className="hidden shrink-0 items-center gap-2 xl:flex">
            <span
              aria-hidden="true"
              className="mr-0.5 h-7 w-px bg-[#C6D8C7]"
            />
            {renderActions(false)}
          </div>

          {/* Bouton burger mobile */}
          <button
            ref={mobileToggleRef}
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="menu-mobile"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setMobileOpen((open) => !open)}
            className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#064B2E] text-[#F7F8F1] transition-colors hover:bg-[#023D25] xl:hidden ${FOCUS}`}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            >
              <path
                d={mobileOpen ? 'M6 6l12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'}
              />
            </svg>
          </button>
        </div>

        {/* Menu mobile flottant sous la pilule */}
        {mobileOpen ? (
          <nav
            id="menu-mobile"
            aria-label="Navigation mobile"
            className="mx-auto mt-2.5 max-h-[calc(100dvh-100px)] max-w-[560px] overflow-y-auto rounded-3xl border border-[#C6D8C7] bg-[#F7F8F1] px-4 py-4 pb-[calc(16px+env(safe-area-inset-bottom))] shadow-[0_18px_40px_-12px_rgba(2,61,37,0.3)] xl:hidden"
          >
            <ul className="space-y-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.label}>
                  {renderLiveItem(item, true)}
                  {item.hasMenu && openMenu === 'services' ? (
                    <ServiceImageList
                      id="services-mobile"
                      onSelect={handleNavClick}
                      className="px-2 py-1"
                    />
                  ) : null}
                </li>
              ))}
            </ul>
            <div className="mt-4 grid gap-2.5 border-t border-[#DDD6C2] pt-4">
              {renderActions(true)}
            </div>
          </nav>
        ) : null}
      </div>
    </header>
  );
}
