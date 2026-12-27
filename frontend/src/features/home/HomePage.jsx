import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CloudRain,
  Languages,
  Mic,
  ShieldCheck,
  Sprout,
  WifiOff,
} from 'lucide-react';
import heroPhoto from '@/assets/images/hero-agro.jpg';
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
import { ServiceCard } from './ServiceCard.jsx';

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
      className={`min-h-screen bg-white text-slate-900 ${
        showBottomBarSpace ? 'pb-[calc(76px+env(safe-area-inset-bottom))] xl:pb-0' : ''
      }`}
    >
      <UnifiedNavbar />

      <main className="pt-[64px] lg:pt-[72px]">
        {/* Section Hero */}
        <section
          aria-labelledby="hero-title"
          className="relative bg-[#F6F8F7] border-b border-[#E2EAE4]"
        >
          <div className="mx-auto max-w-[1320px] px-5 py-7 sm:px-8 lg:px-10 lg:py-14 xl:py-16">
            <div className="grid items-stretch gap-7 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-sm font-medium text-agro-700">
                  Projet académique IST Mamou
                  <span className="mx-2 text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-600">Guinée</span>
                </p>

                <h1
                  id="hero-title"
                  className="mt-3 text-[clamp(2rem,4vw,3.55rem)] font-bold leading-[1.1] tracking-tight text-slate-900 sm:mt-4"
                >
                  La technologie au service de l&apos;agriculture africaine
                </h1>

                <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.6] text-slate-600 sm:mt-5 sm:text-[17px] sm:leading-[1.65]">
                  AGRO réunit dans une même plateforme la location d&apos;engins
                  agricoles, le troc, l&apos;accès aux intrants, les conseils
                  adaptés au terrain et l&apos;entraide entre acteurs ruraux.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3.5">
                  <Link
                    to="/register"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#15803D] px-5 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2 whitespace-nowrap sm:h-12 sm:px-6 sm:text-[15px]"
                  >
                    Créer un compte
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex h-11 items-center justify-center rounded-full border border-[#C9D8CD] bg-white px-5 text-[14px] font-semibold text-[#0B4D22] transition-colors duration-150 hover:bg-[#F0FDF4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2 whitespace-nowrap sm:h-12 sm:px-6 sm:text-[15px]"
                  >
                    Se connecter
                  </Link>
                </div>

                <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-[#D7E2DA] pt-5 sm:mt-10 sm:gap-8 sm:pt-6">
                  {PLATFORM_FIGURES.map((item) => (
                    <div key={item.label} className="flex flex-col-reverse justify-end">
                      <dt className="mt-1 text-xs leading-snug text-slate-600 sm:text-[13px]">
                        {item.label}
                      </dt>
                      <dd className="text-2xl font-bold tracking-tight text-[#0B4D22] tabular-nums sm:text-[28px]">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="lg:col-span-6">
                <div className="relative h-full min-h-[260px] overflow-hidden rounded-[24px] bg-gradient-to-br from-[#0B4D22] via-[#15803D] to-[#65A30D] shadow-[0_24px_60px_-24px_rgba(11,77,34,0.28)] sm:min-h-[380px] lg:min-h-[470px]">
                  {!heroImageError ? (
                    <img
                      src={heroPhoto}
                      alt="Agriculteur souriant consultant son téléphone portable au milieu d'un champ verdoyant"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImageError(true)}
                      className="h-full w-full object-cover object-[22%_18%]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center text-white">
                      <Sprout className="h-12 w-12 text-white/90" aria-hidden="true" />
                      <p className="text-lg font-semibold">AGRO — Plateforme agricole numérique</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section À propos */}
        <section
          id="a-propos"
          aria-labelledby="about-title"
          className="bg-white py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-5">
                <p className="text-sm font-medium text-agro-700">
                  À propos d&apos;AGRO
                </p>
                <h2
                  id="about-title"
                  className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-tight text-slate-900"
                >
                  Connecter les acteurs du monde agricole sur une seule interface
                </h2>
              </div>

              <div className="space-y-4 text-[16px] leading-[1.7] text-slate-600 lg:col-span-7">
                <p>
                  Un petit exploitant ne peut pas toujours acheter un tracteur,
                  mais il peut en louer un quelques jours s&apos;il sait qui en
                  possède un près de chez lui. AGRO s&apos;inspire du modèle
                  « Uber des tracteurs » pour lever les freins d&apos;accès à la
                  mécanisation, aux intrants et à l&apos;information technique.
                </p>
                <p>
                  Porté par une équipe de cinq étudiants de l&apos;Institut
                  Supérieur de Technologie (IST) de Mamou en Licence Génie
                  Informatique, le projet repose sur une architecture React,
                  NestJS, Prisma et PostgreSQL. La création de compte et
                  l&apos;authentification (lot 1) sont déjà opérationnelles.
                </p>
              </div>
            </div>

            <div className="mt-14 border-t border-[#E2EAE4] pt-10">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="text-lg font-semibold text-slate-900">
                  Six profils prévus par la plateforme
                </h3>
                <p className="text-sm text-slate-500">
                  Choix unique lors de l&apos;inscription publique
                </p>
              </div>

              <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                {USER_PROFILES.map((profile) => (
                  <div
                    key={profile.role}
                    className="border-t border-[#E2EAE4] pt-5"
                  >
                    <h4 className="text-[16px] font-semibold text-slate-900">
                      {profile.role}
                    </h4>
                    <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
                      {profile.summary}
                    </p>
                    <p className="mt-3 text-xs font-medium text-agro-700">
                      {profile.access}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section Nos services (grille bento asymétrique) */}
        <section
          id="services"
          aria-labelledby="services-title"
          className="border-y border-[#E2EAE4] bg-[#F6F8F7] py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-agro-700">
                  Nos services
                </p>
                <h2
                  id="services-title"
                  className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-tight text-slate-900"
                >
                  Cinq pôles complémentaires pour accompagner chaque campagne
                </h2>
              </div>
              <p className="max-w-md text-[14px] leading-relaxed text-slate-600">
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

        {/* Section Communauté */}
        <section
          id="communaute"
          aria-labelledby="community-title"
          className="bg-white py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <p className="text-sm font-medium text-agro-700">
                  Communauté et entraide
                </p>
                <h2
                  id="community-title"
                  className="mt-3 text-[clamp(1.75rem,3vw,2.4rem)] font-bold leading-[1.15] tracking-tight text-slate-900"
                >
                  Avancer collectivement face aux défis du terrain
                </h2>
                <p className="mt-4 text-[16px] leading-[1.65] text-slate-600">
                  Au-delà des transactions, AGRO structure la collaboration
                  entre exploitants, coopératives et ONG afin de rompre
                  l&apos;isolement rural et partager les bonnes pratiques.
                </p>
                <Link
                  to="/register"
                  className="mt-7 inline-flex items-center gap-2 text-[15px] font-semibold text-agro-700 transition-colors hover:text-[#0B4D22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-4 rounded-sm"
                >
                  Préparer mon profil membre
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="lg:col-span-7">
                <ol className="divide-y divide-[#E2EAE4] border-y border-[#E2EAE4]">
                  {COMMUNITY_PILLARS.map((pillar) => (
                    <li
                      key={pillar.title}
                      className="grid gap-2 py-6 sm:grid-cols-12 sm:gap-6"
                    >
                      <span className="text-sm font-semibold text-agro-700 tabular-nums sm:col-span-2">
                        {pillar.number}
                      </span>
                      <div className="sm:col-span-10">
                        <h3 className="text-[17px] font-semibold text-slate-900">
                          {pillar.title}
                        </h3>
                        <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600">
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

        {/* Section Conseils agricoles & Accessibilité */}
        <section
          id="conseils"
          aria-labelledby="advice-title"
          className="border-t border-[#E2EAE4] bg-[#F6F8F7] py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-agro-700">
                  Conseils agricoles et accessibilité
                </p>
                <h2
                  id="advice-title"
                  className="mt-3 text-[clamp(1.75rem,3vw,2.4rem)] font-bold leading-[1.15] tracking-tight text-slate-900"
                >
                  Des outils pensés pour la réalité rurale et la faible connectivité
                </h2>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Languages className="h-4 w-4 shrink-0 text-agro-700" aria-hidden="true" />
                <span>Support multilingue et audio prévu dans la conception</span>
              </div>
            </div>

            <div className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {FIELD_CAPABILITIES.map((capability) => {
                const Icon = CAPABILITY_ICONS[capability.iconName] ?? Sprout;
                return (
                  <div
                    key={capability.title}
                    className="border-t border-[#D7E2DA] pt-6"
                  >
                    <Icon
                      className="h-5 w-5 text-agro-700"
                      aria-hidden="true"
                    />
                    <h3 className="mt-3.5 text-[16px] font-semibold text-slate-900">
                      {capability.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
                      {capability.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Appel à l'action final */}
        <section
          aria-labelledby="cta-title"
          className="bg-[#0B4D22] py-16 text-white lg:py-20"
        >
          <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-center lg:px-10">
            <div className="max-w-2xl">
              <h2
                id="cta-title"
                className="text-[clamp(1.75rem,3vw,2.4rem)] font-bold leading-[1.15] tracking-tight text-white"
              >
                Rejoignez l&apos;écosystème AGRO dès aujourd&apos;hui
              </h2>
              <p className="mt-3 text-[16px] leading-relaxed text-emerald-50/90 tracking-[0.005em]">
                La création de compte et la gestion sécurisée du profil sont
                disponibles dès maintenant pour les agriculteurs, coopératives,
                fournisseurs, propriétaires et ONG.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <Link
                to="/register"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-[#0B4D22] transition-colors duration-150 hover:bg-[#DCFCE7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B4D22] whitespace-nowrap"
              >
                Créer un compte
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="inline-flex h-12 items-center justify-center rounded-full border border-white/40 px-6 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B4D22] whitespace-nowrap"
              >
                Se connecter
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Pied de page AGRO */}
      <Footer id="contact" />
    </div>
  );
}
