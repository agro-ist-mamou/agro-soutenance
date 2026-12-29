import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CloudRain,
  Leaf,
  Mic,
  ShieldCheck,
  Sprout,
  Sun,
  WifiOff,
} from 'lucide-react';
import { Link } from 'react-router';
import footerCropField from '@/assets/images/footer-crop-field.jpg';
import conseilsFarmerSmartphone from '@/assets/images/conseils-farmer-smartphone.jpg';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { FIELD_CAPABILITIES } from './homeData.js';

const CAPABILITY_VISUALS = {
  Mic: {
    Icon: Mic,
    badgeBg: 'bg-[#D6F1CA]',
    decor: 'waveform',
  },
  CloudRain: {
    Icon: CloudRain,
    badgeBg: 'bg-[#D6F1CA]',
    decor: 'weather',
  },
  BookOpen: {
    Icon: CalendarDays,
    badgeBg: 'bg-[#D6F1CA]',
    decor: 'leaves',
  },
  WifiOff: {
    Icon: WifiOff,
    badgeBg: 'bg-[#D6F1CA]',
    decor: 'hills',
  },
  BarChart3: {
    Icon: BarChart3,
    badgeBg: 'bg-[#D6F1CA]',
    decor: 'bars',
  },
  ShieldCheck: {
    Icon: ShieldCheck,
    badgeBg: 'bg-[#D6F1CA]',
    decor: 'shield',
  },
};

function CardDecorWatermark({ type }) {
  if (type === 'waveform') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 120 34"
        className="pointer-events-none absolute bottom-2 left-3 h-7 w-24 text-[#138A4B]/18"
        fill="currentColor"
      >
        {[4, 12, 20, 28, 36, 44, 52, 60, 68, 76, 84, 92, 100, 108].map((x, idx) => {
          const heights = [10, 18, 12, 26, 16, 30, 14, 24, 28, 12, 20, 14, 9, 16];
          const h = heights[idx % heights.length];
          return <rect key={x} x={x} y={34 - h} width="4" height={h} rx="2" />;
        })}
      </svg>
    );
  }

  if (type === 'bars') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 120 36"
        className="pointer-events-none absolute bottom-0 left-3 h-8 w-24 text-[#138A4B]/15"
        fill="currentColor"
      >
        <rect x="6" y="20" width="12" height="16" rx="2" />
        <rect x="24" y="13" width="12" height="23" rx="2" />
        <rect x="42" y="16" width="12" height="20" rx="2" />
        <rect x="60" y="6" width="12" height="30" rx="2" />
        <rect x="78" y="11" width="12" height="25" rx="2" />
        <rect x="96" y="18" width="12" height="18" rx="2" />
      </svg>
    );
  }

  if (type === 'leaves') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 120 44"
        className="pointer-events-none absolute bottom-0 left-0 h-11 w-28 text-[#75C943]/22"
        fill="currentColor"
      >
        <path d="M0 44 C12 22 30 12 52 14 C46 30 30 42 0 44 Z" />
        <path d="M36 44 C46 24 66 16 86 24 C72 36 54 44 36 44 Z" fillOpacity="0.65" />
      </svg>
    );
  }

  if (type === 'shield') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 120 42"
        className="pointer-events-none absolute bottom-0 left-0 h-10 w-28 text-[#138A4B]/14"
        fill="currentColor"
      >
        <path d="M0 42 C24 22 52 18 82 30 C96 36 108 38 120 42 Z" />
        <rect x="58" y="16" width="22" height="20" rx="4" fillOpacity="0.7" />
        <path
          d="M63 16 V12 a6 6 0 0 1 12 0 v4"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 140 38"
      className="pointer-events-none absolute bottom-0 left-0 h-9 w-32 text-[#138A4B]/14"
      fill="currentColor"
    >
      <path d="M0 38 C28 16 58 14 90 26 C110 34 126 30 140 24 L140 38 Z" />
      <circle cx="96" cy="20" r="5" fillOpacity="0.65" />
      <rect x="94.5" y="23" width="3" height="8" rx="1" fillOpacity="0.65" />
    </svg>
  );
}

export function ConseilsSection({ id = 'conseils' }) {
  const { user, isLoading } = useAuth();
  const isAuthenticated = !isLoading && Boolean(user);

  function resolveCapabilityDestination(iconName) {
    if (isAuthenticated) {
      return '/compte';
    }
    return iconName === 'ShieldCheck' ? '/login' : '/register';
  }

  function handleExploreClick(event) {
    const grid = document.getElementById('conseils-cards');
    if (grid) {
      event.preventDefault();
      grid.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  return (
    <section
      id={id}
      aria-labelledby="advice-title"
      className="relative scroll-mt-[76px] overflow-hidden bg-[#F7F5EA]"
    >
      {/* Grande bannière agricole immersive fidèle à la maquette */}
      <div className="relative overflow-hidden bg-[#023D25]">
        {/* Photographie réaliste haute résolution d'un agriculteur guinéen consultant son smartphone */}
        <img
          src={conseilsFarmerSmartphone}
          alt="Agriculteur africain moderne souriant consultant son smartphone au milieu d'un champ cultivé verdoyant en Guinée"
          loading="lazy"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-[72%_18%] sm:object-[70%_16%] lg:object-[70%_18%]"
        />

        {/* Voile vert forêt équilibré : texte lisible à gauche, photographie lumineuse et nette à droite */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#023D25]/66 sm:bg-[#023D25]/46 lg:hidden"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0"
          style={{
            background:
              'linear-gradient(94deg, rgba(2,61,37,0.92) 0%, rgba(6,75,46,0.78) 30%, rgba(6,75,46,0.26) 50%, rgba(2,61,37,0.02) 72%, rgba(2,61,37,0.16) 100%)',
          }}
        />

        {/* Accent végétal discret sur le bord gauche */}
        <svg
          aria-hidden="true"
          viewBox="0 0 90 180"
          className="pointer-events-none hidden sm:block absolute bottom-10 left-0 z-10 h-36 w-20 text-[#5EC92E]/85 drop-shadow-[0_6px_12px_rgba(2,61,37,0.45)] lg:h-44 lg:w-24"
          fill="currentColor"
        >
          <path d="M-8 148 C18 118 46 102 74 96 C54 128 24 148 -8 158 Z" />
          <path d="M-10 120 C14 78 44 52 78 42 C58 84 26 112 -10 130 Z" fill="#77DC3F" />
          <path d="M-6 96 C10 56 32 32 58 20 C46 56 22 86 -6 108 Z" fill="#2BA833" fillOpacity="0.9" />
          <path d="M-4 146 C22 108 48 80 76 44" fill="none" stroke="#185C22" strokeWidth="2.4" strokeLinecap="round" />
        </svg>

        <div className="relative z-10 mx-auto flex min-h-[420px] max-w-[1320px] flex-col justify-center px-5 pb-24 pt-16 sm:min-h-[470px] sm:px-8 sm:pb-28 sm:pt-20 lg:min-h-[520px] lg:px-10 lg:pb-32 lg:pt-20">
          <div className="max-w-[610px]">
            {/* Badge jaune agricole fidèle à la maquette */}
            <span className="inline-flex items-center gap-2 rounded-full bg-[#F2DF2A] px-4 py-1.5 text-[13.5px] font-bold text-[#064B2E] shadow-[0_8px_20px_-10px_rgba(242,223,42,0.8)]">
              <Leaf className="h-4 w-4 text-[#0A6E29]" strokeWidth={2.4} aria-hidden="true" />
              <span>Conseils agricoles</span>
            </span>

            <h2
              id="advice-title"
              className="mt-5 text-[clamp(2rem,4.3vw,3.4rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-[#FBFBF5] drop-shadow-[0_2px_12px_rgba(2,61,37,0.45)]"
            >
              Des conseils intelligents
              <br />
              pour une{' '}
              <span className="text-[#6CE835]">agriculture</span>
              <br />
              <span className="text-[#6CE835]">plus productive</span> et durable
            </h2>

            <p className="mt-4 max-w-[46ch] text-[15px] font-medium leading-[1.6] text-[#EEF7ED] drop-shadow-[0_1px_8px_rgba(2,61,37,0.5)] sm:mt-5 sm:text-[16.5px]">
              AGRO vous accompagne dans vos décisions agricoles, même dans les
              zones rurales où la connexion est limitée.
            </p>

            <a
              href="#conseils-cards"
              onClick={handleExploreClick}
              className="group mt-7 inline-flex h-12 items-center gap-2.5 rounded-full bg-gradient-to-r from-[#1FA22E] to-[#36BC3B] px-6.5 text-[15px] font-bold text-white shadow-[0_14px_28px_-10px_rgba(31,162,46,0.75)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#168A25] hover:to-[#2CA331] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2DF2A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#023D25]"
            >
              <Sprout className="h-4.5 w-4.5 text-[#E5FA8C]" aria-hidden="true" />
              <span>Explorer les conseils</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>
          </div>

          {/* Slogan manuscrit flottant à droite (dégagé du visage et du bras) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden select-none min-[1280px]:block absolute right-4 top-[22%] -rotate-[5deg] text-center"
          >
            <p
              className="text-[24px] font-bold leading-[1.08] text-white drop-shadow-[0_3px_14px_rgba(2,61,37,0.9)]"
              style={{ fontFamily: 'var(--font-script)' }}
            >
              Ensemble pour une
              <br />
              agriculture durable
            </p>
            <svg
              viewBox="0 0 210 18"
              className="mx-auto mt-1 h-3.5 w-36 text-[#F2DF2A] drop-shadow-[0_2px_6px_rgba(2,61,37,0.65)]"
              fill="none"
            >
              <path
                d="M4 13 C58 3 136 2 206 10"
                stroke="currentColor"
                strokeWidth="4.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Vague organique jaune + vert lumineux + vert forêt + crème */}
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[62px] w-full sm:h-[82px] lg:h-[98px]"
        >
          <path
            d="M840 120 C1060 72 1260 22 1440 2 L1440 120 Z"
            fill="#F2DF2A"
          />
          <path
            d="M780 120 C1020 82 1240 42 1440 20 L1440 120 Z"
            fill="#47C13C"
          />
          <path
            d="M700 120 C980 86 1210 62 1440 44 L1440 120 Z"
            fill="#064B2E"
          />
          <path
            d="M0 98 C240 72 520 76 800 94 C1060 110 1270 100 1440 78 L1440 120 L0 120 Z"
            fill="#F7F5EA"
          />
        </svg>
      </div>

      {/* Grille des 6 cartes de fonctionnalités (3 cols desktop / 2 tablet / 1 mobile) */}
      <div
        id="conseils-cards"
        className="relative z-20 mx-auto max-w-[1320px] px-5 pb-16 pt-4 sm:px-8 sm:pb-20 lg:px-10"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {FIELD_CAPABILITIES.map((capability, index) => {
            const visual = CAPABILITY_VISUALS[capability.iconName] ?? {
              Icon: Sprout,
              badgeBg: 'bg-[#D6F1CA]',
              decor: 'hills',
            };
            const { Icon } = visual;
            const destination = resolveCapabilityDestination(capability.iconName);

            return (
              <Link
                key={capability.title}
                to={destination}
                style={{ transitionDelay: `${index * 40}ms` }}
                className="group relative flex h-full min-h-[146px] items-center gap-3 overflow-hidden rounded-[22px] border border-[#DDE7D9] bg-[#FCFBF5] p-4 shadow-[0_12px_30px_-18px_rgba(6,75,46,0.22)] transition-all duration-200 hover:-translate-y-1 hover:border-[#75C943] hover:shadow-[0_20px_40px_-20px_rgba(6,75,46,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5EA] sm:min-h-[158px] sm:gap-4 sm:p-5.5"
              >
                {/* Décoration végétale/métier subtile en bas à gauche */}
                <CardDecorWatermark type={visual.decor} />

                {/* Icône circulaire verte à gauche */}
                <span
                  aria-hidden="true"
                  className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${visual.badgeBg} text-[#064B2E] transition-colors duration-200 group-hover:bg-[#C3ECAF] sm:h-[72px] sm:w-[72px]`}
                >
                  {capability.iconName === 'CloudRain' ? (
                    <span className="relative flex items-center justify-center">
                      <Sun
                        className="absolute -right-1.5 -top-1.5 h-3.5 w-3.5 text-[#E8A317] sm:-right-2 sm:-top-2 sm:h-4.5 sm:w-4.5"
                        strokeWidth={2.5}
                      />
                      <Icon className="h-6 w-6 sm:h-9 sm:w-9" strokeWidth={2} />
                    </span>
                  ) : (
                    <Icon className="h-6 w-6 sm:h-9 sm:w-9" strokeWidth={2} />
                  )}
                </span>

                {/* Séparateur vertical vert */}
                <span
                  aria-hidden="true"
                  className="relative z-10 h-14 w-[2.5px] shrink-0 rounded-full bg-[#39B536] sm:h-16"
                />

                {/* Titre + description lisible */}
                <div className="relative z-10 min-w-0 flex-1">
                  <h3 className="text-[15.5px] font-extrabold leading-snug text-[#064B2E] sm:text-[17px]">
                    {capability.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-[1.48] text-[#3B4C41] sm:text-[13.5px]">
                    {capability.description}
                  </p>
                </div>

                {/* Flèche d'accès circulaire à droite */}
                <span
                  aria-hidden="true"
                  className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D6F1CA] text-[#064B2E] transition-all duration-200 group-hover:translate-x-1 group-hover:bg-[#138A4B] group-hover:text-white sm:h-9 sm:w-9"
                >
                  <ArrowRight className="h-4 w-4 sm:h-4.5 sm:w-4.5" strokeWidth={2.4} />
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Pied de section vert forêt + jaune + photo agricole discrète */}
      <div className="relative overflow-hidden bg-[#064B2E]">
        <img
          src={footerCropField}
          alt=""
          loading="lazy"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(92deg, rgba(2,61,37,0.94) 0%, rgba(6,75,46,0.78) 54%, rgba(6,75,46,0.38) 100%)',
          }}
        />

        {/* Vague supérieure crème → jaune → vert lumineux */}
        <svg
          viewBox="0 0 1440 54"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none relative z-10 block h-9 w-full sm:h-12"
        >
          <path d="M0 0 L1440 0 L1440 54 L0 54 Z" fill="transparent" />
          <path d="M0 0 L1440 0 L1440 24 C1060 8 640 42 260 28 L0 18 Z" fill="#F7F5EA" />
          <path d="M0 10 C120 2 240 16 390 28 L0 44 Z" fill="#F2DF2A" />
          <path d="M0 24 C190 8 440 22 720 34 C1020 46 1260 28 1440 14 L1440 54 L0 54 Z" fill="#47C13C" fillOpacity="0.88" />
          <path d="M0 32 C220 14 540 26 880 42 C1140 54 1320 42 1440 28 L1440 54 L0 54 Z" fill="#064B2E" />
        </svg>

        <div className="relative z-10 mx-auto flex max-w-[1320px] items-center gap-3 px-5 pb-5 pt-2 text-sm font-semibold text-[#F4FAF3] sm:px-8 lg:px-10">
          <Sprout className="h-5 w-5 shrink-0 text-[#7EE844]" aria-hidden="true" />
          <span>AGRO — Ensemble pour une agriculture innovante et durable</span>
        </div>
      </div>
    </section>
  );
}
