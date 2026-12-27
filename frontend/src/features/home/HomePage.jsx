import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CloudRain,
  Database,
  Handshake,
  Languages,
  Layers,
  Lightbulb,
  Mic,
  PlayCircle,
  Rocket,
  ShieldCheck,
  Sprout,
  Tractor,
  Users,
  WifiOff,
} from 'lucide-react';
import aboutTractorSunrise from '@/assets/images/about-tractor-sunrise.jpg';
import heroGuineaFarmer from '@/assets/images/hero-guinea-farmer.jpg';
import { Footer } from '@/components/navigation/Footer.jsx';
import { UnifiedNavbar } from '@/components/navigation/UnifiedNavbar.jsx';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import {
  COMMUNITY_PILLARS,
  CORE_SERVICES,
  FIELD_CAPABILITIES,
  PLATFORM_FIGURES,
  USER_PROFILES,
} from './homeData.js';
import { ContactSection } from './ContactSection.jsx';
import { ServiceCard } from './ServiceCard.jsx';

const HERO_PILLARS = [
  {
    id: 'durable',
    title: 'Agriculture durable',
    description: 'Des solutions pour une agriculture plus verte.',
    href: '#conseils',
    icon: Sprout,
  },
  {
    id: 'equipements',
    title: 'Équipements modernes',
    description: 'Trouvez le matériel adapté à vos besoins.',
    href: '#services',
    icon: Tractor,
  },
  {
    id: 'cooperation',
    title: 'Coopération agricole',
    description: 'Collaborez et développez ensemble.',
    href: '#communaute',
    icon: Users,
  },
  {
    id: 'marches',
    title: 'Marchés agricoles',
    description: 'Achetez et échangez en toute confiance.',
    href: '#services',
    icon: Handshake,
  },
  {
    id: 'innovation',
    title: 'Innovation',
    description: 'Découvrez les dernières innovations agricoles.',
    href: '#conseils',
    icon: Lightbulb,
  },
];

const FIGURE_ICONS = [Layers, Users, Database];

const CAPABILITY_ICONS = {
  Mic,
  CloudRain,
  BookOpen,
  WifiOff,
  BarChart3,
  ShieldCheck,
};

export function HomePage() {
  const { hash } = useLocation();
  const { user, isLoading } = useAuth();
  const [heroImageError, setHeroImageError] = useState(false);
  const [aboutImageError, setAboutImageError] = useState(false);
  const showBottomBarSpace = !isLoading && Boolean(user);

  useEffect(() => {
    if (!hash) return;
    const targetId = hash.slice(1);
    const target = document.getElementById(targetId);
    if (target) {
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [hash]);

  return (
    <div
      className={`min-h-screen bg-[#F3EFE2] text-[#16261B] ${
        showBottomBarSpace ? 'pb-[calc(76px+env(safe-area-inset-bottom))] xl:pb-0' : ''
      }`}
    >
      <UnifiedNavbar />

      <main>
        {/* Section Hero plein écran : la navbar flottante repose directement sur le paysage forestier */}
        <section
          aria-labelledby="hero-title"
          className="relative overflow-hidden bg-[#042A14]"
        >
          {/* Photographie authentique de l'agriculteur guinéen */}
          {!heroImageError ? (
            <img
              src={heroGuineaFarmer}
              alt="Agriculteur guinéen souriant consultant une tablette numérique dans les hauteurs cultivées du Fouta Djallon"
              referrerPolicy="no-referrer"
              onError={() => setHeroImageError(true)}
              className="absolute inset-x-0 bottom-0 top-[44px] h-[calc(100%-44px)] w-full object-cover object-[72%_0%] sm:top-[52px] sm:h-[calc(100%-52px)] lg:top-[56px] lg:h-[calc(100%-56px)] lg:object-[68%_0%]"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-[#042A14] via-[#0B4D22] to-[#15803D]"
            />
          )}

          {/* Voile supérieur doux pour fondre le haut de la photo derrière la navbar flottante */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#042A14] via-[#042A14]/65 to-transparent"
          />

          {/* Voile vert forêt assurant un contraste fort à gauche */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#042A14]/68 sm:bg-[#042A14]/56 lg:bg-transparent"
          />
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-0"
            style={{
              background:
                'linear-gradient(92deg, rgba(4,42,20,0.94) 0%, rgba(5,52,24,0.82) 37%, rgba(6,58,26,0.28) 62%, rgba(4,42,20,0.10) 100%)',
            }}
          />

          {/* Ombre douce de transition inférieure */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#042A14]/55 to-transparent"
          />

          <div className="relative z-10 mx-auto flex min-h-[540px] max-w-[1320px] flex-col justify-center px-5 pb-20 pt-[108px] sm:min-h-[580px] sm:px-8 sm:pb-24 sm:pt-[118px] lg:min-h-[630px] lg:px-10 lg:pb-28 lg:pt-[124px]">
            <div className="max-w-[600px]">
              <div className="flex items-stretch gap-4 sm:gap-5">
                <span
                  aria-hidden="true"
                  className="w-[4px] shrink-0 rounded-full bg-[#84CC16]"
                />
                <h1
                  id="hero-title"
                  className="text-[clamp(2.35rem,5.2vw,4.05rem)] font-extrabold leading-[1.06] tracking-[-0.025em] text-[#FBF9F2]"
                >
                  Le numérique
                  <br />
                  au service de
                  <br />
                  <span className="text-[#9EF01A]">l&apos;agriculture</span>
                </h1>
              </div>

              <p className="mt-5 max-w-[46ch] text-[15.5px] font-medium leading-[1.6] text-[#ECF3EC]/95 sm:mt-6 sm:text-[17.5px]">
                Une plateforme pour découvrir les services agricoles et connecter
                les acteurs du secteur en Guinée.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
                <Link
                  to="/register"
                  className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-[#0D6E23] px-6 text-[15px] font-semibold text-[#FBF9F2] shadow-[0_12px_26px_-10px_rgba(13,110,35,0.75)] transition-all duration-150 hover:bg-[#0B5C1C] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] focus-visible:ring-offset-2 focus-visible:ring-offset-[#042A14] whitespace-nowrap"
                >
                  <Rocket className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                  <span>Rejoindre AGRO</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <a
                  href="#a-propos"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#FBF9F2]/75 bg-[#042A14]/35 px-6 text-[15px] font-semibold text-[#FBF9F2] backdrop-blur-xs transition-colors duration-150 hover:bg-[#FBF9F2]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] focus-visible:ring-offset-2 focus-visible:ring-offset-[#042A14] whitespace-nowrap"
                >
                  <PlayCircle className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>En savoir plus</span>
                </a>
              </div>
            </div>

            {/* Slogan manuscrit flottant (dégage le visage et le chapeau) */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden select-none min-[1280px]:block absolute right-6 top-[118px] -rotate-[4deg] text-center"
            >
              <p
                className="text-[31px] font-bold leading-[1.05] text-[#FBF9F2] drop-shadow-[0_2px_10px_rgba(0,0,0,0.48)]"
                style={{ fontFamily: 'var(--font-script)' }}
              >
                Ensemble pour une
                <br />
                agriculture durable
              </p>
              <svg
                viewBox="0 0 210 18"
                className="mx-auto mt-1 h-4 w-44 text-[#EAB308]"
                fill="none"
              >
                <path
                  d="M4 13C56 4 132 3 206 10"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </section>

        {/* Cinq piliers superposés sur un bandeau vert clair doux */}
        <section
          aria-label="Les cinq piliers d'AGRO"
          className="relative z-20 bg-[#E4EFE5] px-4 pb-6 sm:px-8 lg:px-10"
        >
          <div className="mx-auto max-w-[1320px] -mt-12 sm:-mt-14 lg:-mt-16 relative">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-4">
              {HERO_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <a
                    key={pillar.id}
                    href={pillar.href}
                    className="group relative flex flex-col items-center overflow-hidden rounded-[20px] border border-[#C6D8C7] bg-[#FBF9F2] px-3.5 py-5 text-center shadow-[0_14px_30px_-16px_rgba(7,59,26,0.22)] transition-all duration-200 hover:-translate-y-1 hover:border-[#EAB308] hover:shadow-[0_18px_36px_-16px_rgba(7,59,26,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E23] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E4EFE5] lg:px-3 xl:px-5 xl:py-6"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0B4D22] via-[#0D6E23] to-[#EAB308] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    />
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#0D6E23] to-[#0B4D22] text-[#FBF9F2] shadow-[0_8px_18px_-6px_rgba(11,77,34,0.5)] transition-transform duration-200 group-hover:scale-105">
                      <Icon className="h-5.5 w-5.5" aria-hidden="true" />
                    </span>
                    <h2 className="mt-3.5 text-[14px] font-bold leading-snug text-[#0B4D22] xl:text-[15px]">
                      {pillar.title}
                    </h2>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-[#3F5345] xl:text-[13px]">
                      {pillar.description}
                    </p>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section À propos d'AGRO — fond beige naturel chaleureux */}
        <section
          id="a-propos"
          aria-labelledby="about-title"
          className="relative overflow-hidden border-y border-[#DDD6C2] bg-[#F3EFE2] pb-20 pt-16 sm:pt-20 lg:pb-24 lg:pt-20"
        >
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B4D22] px-3.5 py-1.5 text-[13px] font-semibold text-[#FBF9F2]">
                  <Sprout className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden="true" />
                  <span>À propos d&apos;AGRO</span>
                </span>

                <h2
                  id="about-title"
                  className="mt-4 text-[clamp(1.75rem,3vw,2.45rem)] font-extrabold leading-[1.15] tracking-tight text-[#0B4D22]"
                >
                  Une plateforme innovante pour une agriculture prospère
                </h2>

                <p className="mt-4 text-[15.5px] leading-[1.7] text-[#35463A]">
                  AGRO est une initiative numérique portée par une équipe de cinq
                  étudiants de l&apos;IST de Mamou. Inspirée du modèle « Uber des
                  tracteurs », elle connecte agriculteurs, fournisseurs,
                  coopératives, propriétaires d&apos;engins et ONG pour une
                  agriculture productive, durable et inclusive en Guinée.
                </p>

                <dl className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-4 rounded-2xl border border-[#DDD6C2] bg-[#FBF9F2] px-5 py-4 shadow-[0_6px_20px_-14px_rgba(11,77,34,0.18)] sm:flex-nowrap sm:gap-x-6">
                  {PLATFORM_FIGURES.map((item, idx) => {
                    const Icon = FIGURE_ICONS[idx] ?? Layers;
                    return (
                      <div
                        key={item.label}
                        className={`flex items-center gap-2.5 ${
                          idx > 0
                            ? 'sm:border-l sm:border-[#DDD6C2] sm:pl-5'
                            : ''
                        }`}
                      >
                        <Icon
                          className="h-5 w-5 shrink-0 text-[#0D6E23]"
                          aria-hidden="true"
                        />
                        <div className="flex flex-col-reverse">
                          <dt className="text-[11.5px] leading-tight text-[#435648]">
                            {item.label}
                          </dt>
                          <dd className="text-[21px] font-extrabold leading-tight tracking-tight text-[#0B4D22] tabular-nums">
                            {item.value}
                          </dd>
                        </div>
                      </div>
                    );
                  })}
                </dl>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <a
                    href="#services"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#0D6E23] px-6 text-[15px] font-semibold text-[#FBF9F2] shadow-[0_10px_22px_-12px_rgba(11,77,34,0.55)] transition-all duration-150 hover:bg-[#0B4D22] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E23] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3EFE2] whitespace-nowrap"
                  >
                    <span>Découvrir AGRO</span>
                    <ArrowRight className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Visuel tracteur au lever du soleil encadré de vert forêt, lime et bordure crème */}
              <div className="relative lg:col-span-7">
                <div className="relative ml-auto max-w-[760px] pt-3 pl-3 sm:pl-5">
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 right-4 rounded-tl-[110px] rounded-bl-[72px] rounded-tr-[28px] rounded-br-[28px] bg-gradient-to-br from-[#EAB308] via-[#65A30D] to-[#0B4D22] lg:rounded-tl-[175px] lg:rounded-bl-[96px]"
                  />

                  <div className="relative aspect-[16/10] overflow-hidden rounded-tl-[104px] rounded-bl-[68px] rounded-tr-[24px] rounded-br-[24px] bg-[#0B4D22] shadow-[0_24px_54px_-22px_rgba(7,59,26,0.36)] ring-4 ring-[#FBF9F2] lg:rounded-tl-[168px] lg:rounded-bl-[92px]">
                    {!aboutImageError ? (
                      <img
                        src={aboutTractorSunrise}
                        alt="Tracteur agricole vert labourant des rangs de cultures au lever du soleil face aux collines de Guinée"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() => setAboutImageError(true)}
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center text-[#FBF9F2]">
                        <Tractor className="h-12 w-12 text-[#FBF9F2]/90" aria-hidden="true" />
                        <p className="text-lg font-semibold">
                          Modernisation agricole en Guinée
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Six profils prévus par la plateforme — cartes crème chaleureuses */}
            <div className="mt-16 border-t border-[#D8D1BD] pt-10 lg:mt-20">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span
                    aria-hidden="true"
                    className="mb-2.5 block h-1 w-10 rounded-full bg-[#EAB308]"
                  />
                  <h3 className="text-[21px] font-extrabold tracking-tight text-[#0B4D22]">
                    Six profils prévus par la plateforme
                  </h3>
                </div>
                <p className="text-sm font-medium text-[#435648]">
                  Choix possible lors de l&apos;inscription ou depuis votre compte
                </p>
              </div>

              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {USER_PROFILES.map((profile) => (
                  <div
                    key={profile.role}
                    className="group rounded-[18px] border border-[#D8D1BD] border-t-[3px] border-t-[#0D6E23] bg-[#FBF9F2] p-5 shadow-[0_8px_22px_-16px_rgba(11,77,34,0.18)] transition-all duration-150 hover:-translate-y-0.5 hover:border-t-[#EAB308]"
                  >
                    <h4 className="text-[16px] font-bold text-[#0B4D22]">
                      {profile.role}
                    </h4>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#3F5345]">
                      {profile.summary}
                    </p>
                    <p className="mt-3 text-xs font-semibold text-[#0D6E23]">
                      {profile.access}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section Nos services — vert agricole très clair */}
        <section
          id="services"
          aria-labelledby="services-title"
          className="border-b border-[#C6D8C7] bg-[#E4EFE5] py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B4D22]">
                  <span
                    aria-hidden="true"
                    className="h-1 w-6 rounded-full bg-[#EAB308]"
                  />
                  <span>Nos services</span>
                </p>
                <h2
                  id="services-title"
                  className="mt-3 text-[clamp(1.75rem,3vw,2.45rem)] font-extrabold leading-[1.15] tracking-tight text-[#0B4D22]"
                >
                  Cinq pôles complémentaires pour accompagner chaque campagne
                </h2>
              </div>
              <p className="max-w-md text-[14.5px] leading-relaxed text-[#35463A]">
                Ces fonctionnalités décrivent le périmètre documenté dans le
                cahier des charges et le README du projet. Leur ouverture
                s&apos;effectue progressivement après le lot 1.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:items-stretch">
              {CORE_SERVICES.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          </div>
        </section>

        {/* Section Communauté — bandeau institutionnel vert forêt affirmé */}
        <section
          id="communaute"
          aria-labelledby="community-title"
          className="border-y-4 border-[#EAB308]/85 bg-[#0B4D22] py-20 text-[#FBF9F2] lg:py-24"
        >
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#FACC15]">
                  <span
                    aria-hidden="true"
                    className="h-1 w-6 rounded-full bg-[#FACC15]"
                  />
                  <span>Communauté et entraide</span>
                </p>
                <h2
                  id="community-title"
                  className="mt-3 text-[clamp(1.75rem,3vw,2.4rem)] font-extrabold leading-[1.15] tracking-tight text-[#FBF9F2]"
                >
                  Avancer collectivement face aux défis du terrain
                </h2>
                <p className="mt-4 text-[16px] leading-[1.65] text-[#DFEEE0]">
                  Au-delà des transactions, AGRO structure la collaboration
                  entre exploitants, coopératives et ONG afin de rompre
                  l&apos;isolement rural et partager les bonnes pratiques.
                </p>
                <Link
                  to="/register"
                  className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-[#FBF9F2] px-5 text-[14.5px] font-bold text-[#0B4D22] transition-colors hover:bg-[#FACC15] hover:text-[#073B1A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B4D22]"
                >
                  <span>Préparer mon profil membre</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="lg:col-span-7">
                <ol className="divide-y divide-[#FBF9F2]/18 border-y border-[#FBF9F2]/18">
                  {COMMUNITY_PILLARS.map((pillar) => (
                    <li
                      key={pillar.title}
                      className="grid gap-2 py-6 sm:grid-cols-12 sm:gap-6"
                    >
                      <span className="text-sm font-extrabold text-[#FACC15] tabular-nums sm:col-span-2">
                        {pillar.number}
                      </span>
                      <div className="sm:col-span-10">
                        <h3 className="text-[17px] font-bold text-[#FBF9F2]">
                          {pillar.title}
                        </h3>
                        <p className="mt-1.5 text-[15px] leading-relaxed text-[#DFEEE0]/92">
                          {pillar.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* Section Conseils agricoles & Accessibilité — beige naturel */}
        <section
          id="conseils"
          aria-labelledby="advice-title"
          className="border-b border-[#D8D1BD] bg-[#F3EFE2] py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B4D22]">
                  <span
                    aria-hidden="true"
                    className="h-1 w-6 rounded-full bg-[#EAB308]"
                  />
                  <span>Conseils agricoles et accessibilité</span>
                </p>
                <h2
                  id="advice-title"
                  className="mt-3 text-[clamp(1.75rem,3vw,2.4rem)] font-extrabold leading-[1.15] tracking-tight text-[#0B4D22]"
                >
                  Des outils pensés pour la réalité rurale et la faible connectivité
                </h2>
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-[#3F5345]">
                <Languages
                  className="h-4 w-4 shrink-0 text-[#0D6E23]"
                  aria-hidden="true"
                />
                <span>Support multilingue et audio prévu dans la conception</span>
              </div>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FIELD_CAPABILITIES.map((capability) => {
                const Icon = CAPABILITY_ICONS[capability.iconName] ?? Sprout;
                return (
                  <div
                    key={capability.title}
                    className="rounded-[20px] border border-[#D8D1BD] bg-[#FBF9F2] p-6 shadow-[0_8px_24px_-18px_rgba(11,77,34,0.18)] transition-colors hover:border-[#0D6E23]/60"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DFEEE0] text-[#0B4D22]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-[16px] font-bold text-[#0B4D22]">
                      {capability.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#3F5345]">
                      {capability.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section Contact dédiée — vert très clair harmonisé */}
        <ContactSection id="contact" />

        {/* Appel à l'action final — vert forêt profond */}
        <section
          aria-labelledby="cta-title"
          className="relative overflow-hidden border-t-4 border-[#EAB308] bg-[#073B1A] py-16 text-[#FBF9F2] lg:py-20"
        >
          <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-center lg:px-10">
            <div className="max-w-2xl">
              <h2
                id="cta-title"
                className="text-[clamp(1.75rem,3vw,2.4rem)] font-extrabold leading-[1.15] tracking-tight text-[#FBF9F2]"
              >
                Rejoignez l&apos;écosystème{' '}
                <span className="text-[#FACC15]">AGRO</span> dès aujourd&apos;hui
              </h2>
              <p className="mt-3 text-[16px] leading-relaxed text-[#DFEEE0]/92">
                La création de compte et la gestion sécurisée du profil sont
                disponibles dès maintenant pour les agriculteurs, coopératives,
                fournisseurs, propriétaires et ONG.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <Link
                to="/register"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#FBF9F2] px-6 text-[15px] font-bold text-[#0B4D22] transition-colors duration-150 hover:bg-[#FACC15] hover:text-[#073B1A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] focus-visible:ring-offset-2 focus-visible:ring-offset-[#073B1A] whitespace-nowrap"
              >
                <span>Créer un compte</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="inline-flex h-12 items-center justify-center rounded-full border border-[#FBF9F2]/50 px-6 text-[15px] font-semibold text-[#FBF9F2] transition-colors duration-150 hover:bg-[#FBF9F2]/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] focus-visible:ring-offset-2 focus-visible:ring-offset-[#073B1A] whitespace-nowrap"
              >
                Se connecter
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Pied de page AGRO */}
      <Footer />
    </div>
  );
}
