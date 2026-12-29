import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Handshake,
  PackageCheck,
  ShieldCheck,
  Sprout,
  Tractor,
  Users,
} from 'lucide-react';

const AUTO_SCROLL_SPEED_PX_PER_SEC = 42;
const MANUAL_RESUME_DELAY_MS = 1600;

const PROFILE_ICON_MAP = {
  'Agriculteur individuel': Sprout,
  'Coopérative agricole': Users,
  "Propriétaire d'engins": Tractor,
  "Fournisseur d'intrants": PackageCheck,
  'ONG agricole': Handshake,
  Administrateur: ShieldCheck,
};

function readPrefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function ProfileCard({ profile }) {
  const Icon = PROFILE_ICON_MAP[profile.role] ?? Sprout;

  return (
    <article className="relative flex w-[294px] shrink-0 items-center gap-3.5 overflow-hidden rounded-[22px] border border-[#D4E4D1] bg-[#FCFCF7] py-4 pl-5 pr-4 shadow-[0_12px_26px_-16px_rgba(2,61,37,0.26)] select-none sm:w-[344px] sm:gap-4 sm:py-5 sm:pl-6 sm:pr-5 lg:w-[372px]">
      {/* Barre verticale verte arrondie intégrée au bord gauche (fidèle à la maquette) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-3 left-2 w-[4px] rounded-full bg-gradient-to-b from-[#064B2E] via-[#138A4B] to-[#65C43A]"
      />

      {/* Pastille icône circulaire vert forêt entourée d'un fin halo doré */}
      <span
        aria-hidden="true"
        className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#064B2E] to-[#138A4B] text-white shadow-[0_10px_22px_-8px_rgba(6,75,46,0.58)] ring-2 ring-[#E6C84A]/65 sm:h-14 sm:w-14"
      >
        <Icon className="h-6 w-6" strokeWidth={2.1} />
      </span>

      {/* Contenu structuré : accès, titre de profil, description courte */}
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold text-[#4E6153]">
          {profile.access}
        </p>
        <h4 className="mt-0.5 text-[16px] font-extrabold leading-snug text-[#064B2E] sm:text-[16.5px]">
          {profile.role}
        </h4>
        <p className="mt-1 text-[13px] leading-[1.46] text-[#45534B]">
          {profile.summary}
        </p>
      </div>
    </article>
  );
}

export function ProfilesCarousel({ profiles }) {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const directionRef = useRef(1);
  const positionRef = useRef(0);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef(null);
  const uiStateRef = useRef({ overflowing: false, canPrev: false, canNext: false, activeDot: 0 });

  const [isOverflowing, setIsOverflowing] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    readPrefersReducedMotion,
  );
  const [scrollState, setScrollState] = useState({
    activeDot: 0,
    canPrev: false,
    canNext: false,
  });

  const syncScrollState = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const overflowing = maxScroll > 2;
    const current = Math.max(0, Math.min(maxScroll, el.scrollLeft));
    const progress = overflowing ? current / maxScroll : 0;
    const activeDot = overflowing
      ? Math.round(progress * (profiles.length - 1))
      : 0;
    const canPrev = overflowing && current > 2;
    const canNext = overflowing && current < maxScroll - 2;

    const prev = uiStateRef.current;
    if (prev.overflowing !== overflowing) {
      prev.overflowing = overflowing;
      setIsOverflowing(overflowing);
    }
    if (
      prev.activeDot !== activeDot ||
      prev.canPrev !== canPrev ||
      prev.canNext !== canNext
    ) {
      prev.activeDot = activeDot;
      prev.canPrev = canPrev;
      prev.canNext = canNext;
      setScrollState({ activeDot, canPrev, canNext });
    }
  }, [profiles.length]);

  const pauseTemporarily = useCallback((durationMs = MANUAL_RESUME_DELAY_MS) => {
    pausedRef.current = true;
    if (resumeTimerRef.current) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      const el = viewportRef.current;
      if (el) {
        positionRef.current = el.scrollLeft;
      }
      pausedRef.current = false;
    }, durationMs);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => setPrefersReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return undefined;

    syncScrollState();

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncScrollState())
        : null;

    if (observer) {
      observer.observe(viewport);
      observer.observe(track);
    }

    const onWindowResize = () => syncScrollState();
    window.addEventListener('resize', onWindowResize, { passive: true });

    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) syncScrollState();
      });
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      window.removeEventListener('resize', onWindowResize);
      if (resumeTimerRef.current) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, [syncScrollState, profiles.length]);

  // Défilement automatique fluide en va-et-vient (gauche ↔ droite) avec pause au survol
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || !isOverflowing || prefersReducedMotion) return undefined;

    let rafId = 0;
    let lastTime = performance.now();
    positionRef.current = el.scrollLeft;

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (!pausedRef.current && !document.hidden) {
        const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
        if (maxScroll > 2) {
          let next =
            positionRef.current +
            directionRef.current * AUTO_SCROLL_SPEED_PX_PER_SEC * dt;

          if (next >= maxScroll) {
            next = maxScroll;
            directionRef.current = -1;
          } else if (next <= 0) {
            next = 0;
            directionRef.current = 1;
          }

          positionRef.current = next;
          el.scrollLeft = next;
          syncScrollState();
        }
      } else {
        positionRef.current = el.scrollLeft;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOverflowing, prefersReducedMotion, syncScrollState]);

  const scrollByStep = (direction) => {
    const el = viewportRef.current;
    if (!el) return;
    directionRef.current = direction;
    pauseTemporarily();
    const cardStep = 388;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const target = Math.max(
      0,
      Math.min(maxScroll, el.scrollLeft + direction * cardStep),
    );
    el.scrollTo({
      left: target,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const scrollToIndex = (index) => {
    const el = viewportRef.current;
    if (!el) return;
    pauseTemporarily();
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll <= 0) return;
    const target = Math.round(
      (index / Math.max(1, profiles.length - 1)) * maxScroll,
    );
    directionRef.current = target >= el.scrollLeft ? 1 : -1;
    el.scrollTo({
      left: target,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const activeDotIndex = isOverflowing ? scrollState.activeDot : 0;

  return (
    <div
      className="relative mt-5"
      onMouseEnter={() => {
        if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        const el = viewportRef.current;
        if (el) positionRef.current = el.scrollLeft;
        pausedRef.current = false;
      }}
      onFocus={() => {
        if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
        pausedRef.current = true;
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          const el = viewportRef.current;
          if (el) positionRef.current = el.scrollLeft;
          pausedRef.current = false;
        }
      }}
      onTouchStart={() => pauseTemporarily(2200)}
      onPointerDown={() => pauseTemporarily(2200)}
    >
      <div className="flex items-center sm:gap-2.5 lg:gap-3">
        {isOverflowing ? (
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            disabled={!scrollState.canPrev}
            aria-label="Faire défiler les profils vers la gauche"
            className="hidden sm:inline-flex z-20 h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D4E4D1] bg-white text-[#064B2E] shadow-[0_8px_20px_-8px_rgba(2,61,37,0.34)] transition-colors duration-150 hover:border-[#138A4B] hover:bg-[#064B2E] hover:text-white disabled:cursor-default disabled:opacity-35 disabled:hover:border-[#D4E4D1] disabled:hover:bg-white disabled:hover:text-[#064B2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3EFE2]"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : null}

        <div
          ref={viewportRef}
          onScroll={syncScrollState}
          role="region"
          aria-roledescription="carrousel"
          aria-label="Six profils d'acteurs agricoles AGRO"
          className={`no-scrollbar min-w-0 flex-1 py-2 ${
            isOverflowing ? 'overflow-x-auto touch-pan-x' : 'overflow-x-visible'
          }`}
        >
          <div
            ref={trackRef}
            className={`flex items-stretch gap-3.5 sm:gap-4 ${
              isOverflowing ? 'w-max px-0.5' : 'w-full justify-center'
            }`}
          >
            {profiles.map((profile) => (
              <ProfileCard key={profile.role} profile={profile} />
            ))}
          </div>
        </div>

        {isOverflowing ? (
          <button
            type="button"
            onClick={() => scrollByStep(1)}
            disabled={!scrollState.canNext}
            aria-label="Faire défiler les profils vers la droite"
            className="hidden sm:inline-flex z-20 h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D4E4D1] bg-white text-[#064B2E] shadow-[0_8px_20px_-8px_rgba(2,61,37,0.34)] transition-colors duration-150 hover:border-[#138A4B] hover:bg-[#064B2E] hover:text-white disabled:cursor-default disabled:opacity-35 disabled:hover:border-[#D4E4D1] disabled:hover:bg-white disabled:hover:text-[#064B2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3EFE2]"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {isOverflowing ? (
        <div className="mt-3.5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            disabled={!scrollState.canPrev}
            aria-label="Profil précédent"
            className="inline-flex sm:hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#C6D8C7] bg-white text-[#064B2E] shadow-xs transition-colors hover:bg-[#064B2E] hover:text-white disabled:cursor-default disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div
            aria-label="Position dans le carrousel des profils"
            className="flex items-center gap-2"
          >
            {profiles.map((profile, index) => {
              const isCurrent = index === activeDotIndex;
              return (
                <button
                  key={profile.role}
                  type="button"
                  aria-label={`Afficher ${profile.role}`}
                  aria-pressed={isCurrent}
                  onClick={() => scrollToIndex(index)}
                  className={`h-2.5 cursor-pointer rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3EFE2] ${
                    isCurrent
                      ? 'w-7 bg-[#064B2E]'
                      : 'w-2.5 bg-[#C5CEB8] hover:bg-[#138A4B]/70'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollByStep(1)}
            disabled={!scrollState.canNext}
            aria-label="Profil suivant"
            className="inline-flex sm:hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#C6D8C7] bg-white text-[#064B2E] shadow-xs transition-colors hover:bg-[#064B2E] hover:text-white disabled:cursor-default disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
