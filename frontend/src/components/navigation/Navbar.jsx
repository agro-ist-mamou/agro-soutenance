import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import logoUrl from '@/assets/images/logo-agro.png';
import { ICONS, NAV_ITEMS, SERVICES } from './navItems.js';

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7A1E] focus-visible:ring-offset-2';
const TAB = `relative inline-flex items-center gap-1.5 min-[1520px]:gap-2 min-[1600px]:gap-2.5 rounded-full font-semibold whitespace-nowrap transition-colors cursor-pointer ${FOCUS}`;
const DESKTOP = 'h-12 px-1.5 text-[13px] min-[1366px]:text-[14px] min-[1520px]:px-1.5 min-[1520px]:text-[16px]';
const MOBILE = 'w-full min-h-[52px] gap-3 px-4 text-[16px]';

function Icon({ name, className = 'h-4 w-4 min-[1520px]:h-[19px] min-[1520px]:w-[19px]' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" fillRule="evenodd" className={`shrink-0 ${className}`}>
      <path d={ICONS[name]} />
    </svg>
  );
}

function ServiceList({ id, className, onSelect }) {
  return (
    <ul id={id} aria-label="Nos services" className={className}>
      {SERVICES.map((service) => (
        <li key={service.title} className="border-b border-slate-100 last:border-0">
          <Link
            to={service.to}
            onClick={() => onSelect(service.to)}
            className={`flex w-full items-center gap-4 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-[#EAF6E6] ${FOCUS}`}
          >
            <img
              src={service.image}
              alt=""
              referrerPolicy="no-referrer"
              className="h-[51px] w-16 shrink-0 rounded-md object-cover bg-emerald-900/10"
            />
            <span>
              <span className="block text-[15px] font-semibold text-[#10261A]">{service.title}</span>
              <span className="block mt-0.5 text-[13px] leading-[17px] text-slate-600">{service.text}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function NavbarContent({ pathname, hash }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const burgerRef = useRef(null);
  const servicesRef = useRef(null);
  const closeAll = () => {
    setMenuOpen(false);
    setServicesOpen(false);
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

  useEffect(() => {
    function onPointerDown(event) {
      if (event.target.closest('[data-mobile]')) return;
      setMenuOpen(false);
      if (!event.target.closest('[data-services]')) setServicesOpen(false);
    }
    function onKeyDown(event) {
      if (event.key !== 'Escape') return;
      if (servicesOpen) {
        setServicesOpen(false);
        servicesRef.current?.focus();
      } else if (menuOpen) {
        setMenuOpen(false);
        burgerRef.current?.focus();
      }
    }
    const desktop = window.matchMedia('(min-width: 1280px)');
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', closeAll);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', closeAll);
    };
  }, [menuOpen, servicesOpen]);

  function renderItem(item, mobile) {
    const size = mobile ? MOBILE : DESKTOP;
    const content = (
      <>
        <Icon name={item.icon} />
        <span>{item.label}</span>
      </>
    );
    if (item.to) {
      const isHashLink = item.to.startsWith('/#');
      const active = isHashLink
        ? pathname === '/' && hash === item.to.slice(1)
        : pathname === item.to && !hash;
      return (
        <Link to={item.to} onClick={() => handleNavClick(item.to)} aria-current={active ? 'page' : undefined}
          className={`${TAB} ${size} shrink-0 ${isHashLink ? 'text-[#10261A]' : 'text-[#0E4D22]'} ${active ? 'bg-[#DFF0DA] text-[#0E4D22]' : 'hover:bg-[#EAF6E6]'}`}>
          {content}
          {active && <span aria-hidden="true" className="absolute bottom-1 left-1/2 h-[2px] w-10 -translate-x-1/2 rounded-full bg-[#0B6B19]" />}
        </Link>
      );
    }
    if (item.hasMenu) {
      return (
        <button type="button" aria-expanded={servicesOpen}
          aria-controls={mobile ? 'services-mobile' : 'services-desktop'}
          onClick={(event) => {
            servicesRef.current = event.currentTarget;
            setServicesOpen((open) => !open);
          }}
          className={`${TAB} ${size} ${servicesOpen ? 'bg-[#0B6B19] text-white' : 'text-[#10261A] hover:bg-[#EAF6E6]'}`}>
          {content}
          <svg viewBox="0 0 12 8" aria-hidden="true" className={`h-2 w-3 ${servicesOpen ? 'rotate-180' : ''}`}>
            <path d="m1 1 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
      );
    }
    return (
      <button type="button" aria-disabled="true" className={`${TAB} ${size} text-[#10261A] hover:bg-[#EAF6E6]`}>
        {content}
      </button>
    );
  }

  function renderActions(mobile) {
    const size = mobile ? MOBILE + ' justify-center' : 'h-12 px-3 text-[13px] min-[1366px]:text-[14px] min-[1520px]:px-3 min-[1520px]:text-[15px]';
    const login = pathname === '/login';
    const register = pathname === '/register';
    return (
      <>
        <Link to="/login" onClick={closeAll} aria-current={login ? 'page' : undefined}
          className={`${TAB} ${size} text-[#0E4D22] shadow-sm ${login ? 'bg-[#DFF0DA] ring-2 ring-[#0B6B19]' : 'bg-[#F1F7F0] hover:bg-[#DFF0DA]'}`}>
          <Icon name="user" />
          Connexion
        </Link>
        <Link to="/register" onClick={closeAll} aria-current={register ? 'page' : undefined}
          className={`${TAB} ${size} text-white shadow-md hover:bg-[#095514] ${register ? 'bg-[#095514] ring-2 ring-[#84C36A] ring-offset-2' : 'bg-[#0B6B19]'}`}>
          <Icon name="userAdd" />
          Créer un compte
        </Link>
      </>
    );
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-[92px] px-2 pt-2">
      <div className="mx-auto flex h-[84px] max-w-[1680px] items-center justify-between rounded-full bg-white/90 pl-4 pr-3 shadow-[0_4px_18px_rgba(0,0,0,0.10)] backdrop-blur-md sm:pl-5 min-[1520px]:pl-6">
        <div className="flex shrink-0 items-center gap-2.5 min-[1520px]:gap-3 min-[1640px]:gap-5">
          <Link to="/" onClick={closeAll} className={`rounded ${FOCUS}`}>
            <img src={logoUrl} alt="AGRO — Accueil" className="h-14 w-auto min-[1280px]:h-[52px] min-[1366px]:h-[58px] min-[1520px]:h-[62px]" />
          </Link>
          <span aria-hidden="true" className="hidden h-10 w-px bg-[#0B6B19] sm:block" />
          <p className="hidden text-[14px] font-medium italic leading-5 min-[1280px]:text-[12px] min-[1280px]:leading-[18px] min-[1366px]:text-[13px] min-[1520px]:text-[14px] min-[1520px]:leading-5 text-[#0E541E] sm:block">
            Ensemble pour une<br />agriculture durable
          </p>
        </div>

        <nav aria-label="Navigation principale" className="hidden xl:block">
          <ul className="flex items-center gap-0 min-[1366px]:gap-[clamp(0px,calc((100vw_-_1366px)/7),10px)] min-[1520px]:gap-[clamp(0px,calc((100vw_-_1520px)/6),16px)]">
            {NAV_ITEMS.map((item) => (
              <li key={item.label} className="relative" data-services={item.hasMenu || undefined}>
                {renderItem(item, false)}
                {item.hasMenu && servicesOpen && (
                  <ServiceList id="services-desktop" onSelect={handleNavClick} className="absolute -left-3 top-[62px] w-[360px] max-h-[calc(100dvh-104px)] overflow-y-auto rounded-2xl bg-white px-3 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.18)]" />
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          <span aria-hidden="true" className="mr-1 h-10 w-px bg-[#0B6B19]/60" />
          {renderActions(false)}
        </div>

        <button ref={burgerRef} data-mobile type="button" aria-expanded={menuOpen} aria-controls="menu-mobile"
          aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          onClick={() => (menuOpen ? closeAll() : setMenuOpen(true))}
          className={`inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#0B6B19] text-white xl:hidden ${FOCUS}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d={menuOpen ? 'M6 6l12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'} />
          </svg>
        </button>
      </div>

      {menuOpen && (
        <nav id="menu-mobile" data-mobile aria-label="Navigation mobile" className="mx-auto mt-2 max-h-[calc(100dvh-104px)] max-w-[560px] overflow-y-auto rounded-3xl bg-white p-3 shadow-[0_12px_32px_rgba(0,0,0,0.2)] xl:hidden">
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                {renderItem(item, true)}
                {item.hasMenu && servicesOpen && <ServiceList id="services-mobile" onSelect={handleNavClick} className="px-3 py-1" />}
              </li>
            ))}
          </ul>
          <div className="mt-3 grid gap-2 border-t border-slate-200 pt-3">{renderActions(true)}</div>
        </nav>
      )}
    </header>
  );
}

export function Navbar() {
  const { pathname, hash } = useLocation();
  // La clé réinitialise les menus à chaque changement de page
  return <NavbarContent key={pathname} pathname={pathname} hash={hash} />;
}
