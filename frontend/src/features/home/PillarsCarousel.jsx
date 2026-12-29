import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const AUTO_SCROLL_SPEED_PX_PER_SEC = 38;
const MANUAL_RESUME_DELAY_MS = 1600;

function readPrefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function PillarCard({ pillar }) {
  const [imageError, setImageError] = useState(false);
  const Icon = pillar.icon;

  return (
    <article className="relative flex w-[258px] shrink-0 flex-col overflow-hidden rounded-[22px] border border-[#D4E4D1] bg-[#FCFCF7] shadow-[0_12px_26px_-16px_rgba(2,61,37,0.24)] select-none sm:w-[274px] lg:w-[292px]">
      {/* Photographie agricole réelle en haute résolution */}
      <div className="relative h-[164px] w-full shrink-0 overflow-hidden bg-gradient-to-br from-[#064B2E] via-[#138A4B] to-[#65A30D] sm:h-[172px]">
        {pillar.image && !imageError ? (
          <img
            src={pillar.image}
            alt={pillar.alt ?? pillar.title}
            loading="lazy"
            draggable="false"
            onError={() => setImageError(true)}
            className={`h-full w-full object-cover ${pillar.imagePosition ?? 'object-center'}`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-[#F7F8F1]">
            <Icon className="h-10 w-10 text-[#F7F8F1]/90" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#F7F8F1]/90">
              {pillar.title}
            </span>
          </div>
        )}

        {/* Courbe blanche douce entre la photo et le texte */}
        <svg
          viewBox="0 0 300 28"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-px h-7 w-full"
        >
          <path d="M0 10 Q150 32 300 10 L300 28 L0 28 Z" fill="#FCFCF7" />
        </svg>
      </div>

      {/* Pastille icône circulaire verte chevauchant la jonction */}
      <div className="relative z-10 -mt-9 flex justify-center">
        <span
          aria-hidden="true"
          className="flex h-[56px] w-[56px] items-center justify-center rounded-full border-4 border-[#FCFCF7] bg-[#064B2E] text-white shadow-[0_8px_18px_-6px_rgba(2,61,37,0.5)] ring-1 ring-[#D4E4D1]"
        >
          <Icon className="h-6 w-6" strokeWidth={2.1} />
        </span>
      </div>

      {/* Contenu purement informatif (aucun lien ni bouton d'action) */}
      <div className="relative z-10 flex flex-1 flex-col items-center px-4 pb-6 pt-2.5 text-center sm:px-5">
        <h3 className="text-[16.5px] font-extrabold leading-snug text-[#064B2E]">
          {pillar.title}
        </h3>
        <p className="mt-1.5 max-w-[26ch] text-[13.5px] font-medium leading-[1.48] text-[#45534B]">
          {pillar.description}
        </p>
      </div>

      {/* Vague botanique discrète au bas de chaque carte */}
      <svg
        viewBox="0 0 280 42"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[32px] w-full"
      >
        <path
          d="M0 24 C70 4 140 34 210 18 C242 10 264 12 280 18 L280 42 L0 42 Z"
          fill="#DCF2D4"
          fillOpacity="0.68"
        />
        <path
          d="M0 32 C68 20 132 38 208 24 C238 18 262 22 280 26 L280 42 L0 42 Z"
          fill="#9EDB87"
          fillOpacity="0.52"
        />
      </svg>
    </article>
  );
}

export function PillarsCarousel({ pillars }) {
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
      ? Math.round(progress * (pillars.length - 1))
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
  }, [pillars.length]);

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
  }, [syncScrollState, pillars.length]);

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
    const cardStep = 308;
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
      (index / Math.max(1, pillars.length - 1)) * maxScroll,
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
      className="relative"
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
            aria-label="Faire défiler les fonctionnalités vers la gauche"
            className="hidden sm:inline-flex z-20 h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D4E4D1] bg-white text-[#064B2E] shadow-[0_8px_20px_-8px_rgba(2,61,37,0.34)] transition-colors duration-150 hover:border-[#138A4B] hover:bg-[#064B2E] hover:text-white disabled:cursor-default disabled:opacity-35 disabled:hover:border-[#D4E4D1] disabled:hover:bg-white disabled:hover:text-[#064B2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F2F8F0]"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : null}

        <div
          ref={viewportRef}
          onScroll={syncScrollState}
          role="region"
          aria-roledescription="carrousel"
          aria-label="Fonctionnalités agricoles AGRO"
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
            {pillars.map((pillar) => (
              <PillarCard key={pillar.id} pillar={pillar} />
            ))}
          </div>
        </div>

        {isOverflowing ? (
          <button
            type="button"
            onClick={() => scrollByStep(1)}
            disabled={!scrollState.canNext}
            aria-label="Faire défiler les fonctionnalités vers la droite"
            className="hidden sm:inline-flex z-20 h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D4E4D1] bg-white text-[#064B2E] shadow-[0_8px_20px_-8px_rgba(2,61,37,0.34)] transition-colors duration-150 hover:border-[#138A4B] hover:bg-[#064B2E] hover:text-white disabled:cursor-default disabled:opacity-35 disabled:hover:border-[#D4E4D1] disabled:hover:bg-white disabled:hover:text-[#064B2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F2F8F0]"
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
            aria-label="Carte précédente"
            className="inline-flex sm:hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#C6D8C7] bg-white text-[#064B2E] shadow-xs transition-colors hover:bg-[#064B2E] hover:text-white disabled:cursor-default disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div
            aria-label="Position dans le carrousel"
            className="flex items-center gap-2"
          >
            {pillars.map((pillar, index) => {
              const isCurrent = index === activeDotIndex;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  aria-label={`Afficher ${pillar.title}`}
                  aria-pressed={isCurrent}
                  onClick={() => scrollToIndex(index)}
                  className={`h-2.5 cursor-pointer rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F2F8F0] ${
                    isCurrent
                      ? 'w-7 bg-[#064B2E]'
                      : 'w-2.5 bg-[#B7CEB5] hover:bg-[#138A4B]/70'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollByStep(1)}
            disabled={!scrollState.canNext}
            aria-label="Carte suivante"
            className="inline-flex sm:hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#C6D8C7] bg-white text-[#064B2E] shadow-xs transition-colors hover:bg-[#064B2E] hover:text-white disabled:cursor-default disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
