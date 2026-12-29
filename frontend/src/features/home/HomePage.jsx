import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  ArrowRight,
  ChevronRight,
  GraduationCap,
  Handshake,
  Leaf,
  Lightbulb,
  MessagesSquare,
  PlayCircle,
  Rocket,
  ShieldCheck,
  Sprout,
  Tractor,
  Users,
  X,
} from 'lucide-react';
import aboutTractorSunrise from '@/assets/images/about-tractor-sunrise.jpg';
import footerCropField from '@/assets/images/footer-crop-field.jpg';
import heroGuineaFarmer from '@/assets/images/hero-guinea-farmer.jpg';
import serviceConseils from '@/assets/images/service-conseils.jpg';
import serviceTracteur from '@/assets/images/service-tracteur.jpg';
import serviceTroc from '@/assets/images/service-troc.jpg';
import { Footer } from '@/components/navigation/Footer.jsx';
import { UnifiedNavbar } from '@/components/navigation/UnifiedNavbar.jsx';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import {
  COMMUNITY_PILLARS,
  CORE_SERVICES,
  USER_PROFILES,
} from './homeData.js';
import { ConseilsSection } from './ConseilsSection.jsx';
import { ContactSection } from './ContactSection.jsx';
import { PillarsCarousel } from './PillarsCarousel.jsx';
import { ProfilesCarousel } from './ProfilesCarousel.jsx';
import { ServiceCard } from './ServiceCard.jsx';

const HERO_PILLARS = [
  {
    id: 'durable',
    title: 'Agriculture durable',
    description: 'Des solutions pour une agriculture plus verte.',
    image: '/maquettes/lot2-profils/assets/ong.jpg',
    alt: 'Mains tenant une jeune pousse verte dans une terre fertile',
    imagePosition: 'object-center',
    icon: Sprout,
  },
  {
    id: 'equipements',
    title: 'Équipements modernes',
    description: 'Trouvez le matériel adapté à vos besoins.',
    image: serviceTracteur,
    alt: 'Tracteur agricole vert labourant une parcelle verdoyante dans les collines de Guinée',
    imagePosition: 'object-center',
    icon: Tractor,
  },
  {
    id: 'cooperation',
    title: 'Coopération agricole',
    description: 'Collaborez et développez ensemble.',
    image: '/maquettes/lot2-profils/assets/cooperative.jpg',
    alt: 'Membres d’une coopérative agricole guinéenne autour de sacs de riz récolté',
    imagePosition: 'object-[50%_22%]',
    icon: Users,
  },
  {
    id: 'marches',
    title: 'Marchés agricoles',
    description: 'Achetez et échangez en toute confiance.',
    image: serviceTroc,
    alt: 'Commerçantes échangeant tomates, maïs et riz de Guinée sur un marché rural',
    imagePosition: 'object-[50%_18%]',
    icon: Handshake,
  },
  {
    id: 'innovation',
    title: 'Innovation',
    description: 'Découvrez les dernières innovations agricoles.',
    image: serviceConseils,
    alt: 'Agronome et agriculteur africain échangeant autour d’une tablette dans un champ de maïs',
    imagePosition: 'object-[50%_18%]',
    icon: Lightbulb,
  },
];

const COMMUNITY_CARD_ICONS = [MessagesSquare, Users, GraduationCap, ShieldCheck];

export function HomePage() {
  const { hash } = useLocation();
  const { user, profiles, activeProfile, isLoading } = useAuth();
  const [heroImageError, setHeroImageError] = useState(false);
  const [aboutImageError, setAboutImageError] = useState(false);
  const [reminderDismissed, setReminderDismissed] = useState(false);
  const showBottomBarSpace = !isLoading && Boolean(user);
  const showProfileReminder =
    !isLoading && Boolean(user) && !activeProfile && !reminderDismissed;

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
        {/* Section Hero plein écran : navbar flottante directement en haut + vague organique verte/jaune */}
        <section
          aria-labelledby="hero-title"
          className="relative overflow-hidden bg-[#023D25]"
        >
          {/* Photographie authentique haute résolution de l'agriculteur guinéen */}
          {!heroImageError ? (
            <img
              src={heroGuineaFarmer}
              alt="Agriculteur guinéen souriant consultant une tablette numérique dans les hauteurs cultivées du Fouta Djallon"
              referrerPolicy="no-referrer"
              onError={() => setHeroImageError(true)}
              className="absolute inset-0 h-full w-full object-cover object-[72%_12%] lg:object-[66%_12%]"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-[#023D25] via-[#064B2E] to-[#138A4B]"
            />
          )}

          {/* Léger dégradé supérieur pour fondre le haut de la photo sous la navbar flottante */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#023D25]/80 via-[#023D25]/35 to-transparent"
          />

          {/* Voile vert forêt assurant un contraste fort à gauche tout en laissant la photo lumineuse à droite */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#023D25]/66 sm:bg-[#023D25]/52 lg:bg-transparent"
          />
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-0"
            style={{
              background:
                'linear-gradient(92deg, rgba(2,61,37,0.95) 0%, rgba(6,75,46,0.84) 36%, rgba(19,138,75,0.22) 60%, rgba(2,61,37,0.04) 100%)',
            }}
          />

          {/* Ombre douce inférieure */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#023D25]/55 to-transparent"
          />

          <div className="relative z-10 mx-auto flex min-h-[530px] max-w-[1320px] flex-col justify-center px-5 pb-28 pt-[104px] sm:min-h-[580px] sm:px-8 sm:pb-32 sm:pt-[118px] lg:min-h-[640px] lg:px-10 lg:pb-36 lg:pt-[126px]">
            <div className="max-w-[600px]">
              <div className="flex items-stretch gap-4 sm:gap-5">
                <span
                  aria-hidden="true"
                  className="w-[4.5px] shrink-0 rounded-full bg-[#75C943]"
                />
                <h1
                  id="hero-title"
                  className="text-[clamp(2.4rem,5.2vw,4.15rem)] font-extrabold leading-[1.05] tracking-[-0.025em] text-[#F7F8F1] drop-shadow-[0_2px_12px_rgba(2,61,37,0.35)]"
                >
                  Le numérique
                  <br />
                  au service de
                  <br />
                  <span className="text-[#8CE63C]">l&apos;agriculture</span>
                </h1>
              </div>

              <p className="mt-5 max-w-[46ch] text-[15.5px] font-medium leading-[1.6] text-[#EEF5EE] sm:mt-6 sm:text-[17.5px]">
                Une plateforme pour découvrir les services agricoles et connecter
                les acteurs du secteur en Guinée.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
                <Link
                  to="/register"
                  className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#138A4B] to-[#34AD3C] px-6.5 text-[15px] font-bold text-[#F7F8F1] shadow-[0_12px_26px_-8px_rgba(19,138,75,0.75)] transition-all duration-150 hover:-translate-y-0.5 hover:from-[#0F7640] hover:to-[#2A9932] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C84A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#023D25] whitespace-nowrap"
                >
                  <Rocket className="h-4 w-4 text-[#E6C84A]" aria-hidden="true" />
                  <span>Rejoindre AGRO</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <a
                  href="#a-propos"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#F7F8F1]/80 bg-[#023D25]/40 px-6 text-[15px] font-semibold text-[#F7F8F1] backdrop-blur-xs transition-colors duration-150 hover:bg-[#F7F8F1]/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C84A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#023D25] whitespace-nowrap"
                >
                  <PlayCircle className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>En savoir plus</span>
                </a>
              </div>
            </div>

            {/* Slogan manuscrit flottant (dégage totalement le visage et le chapeau) */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden select-none min-[1280px]:block absolute right-8 top-[128px] -rotate-[5deg] text-center"
            >
              <p
                className="text-[31px] font-bold leading-[1.06] text-[#F7F8F1] drop-shadow-[0_2px_10px_rgba(2,61,37,0.62)]"
                style={{ fontFamily: 'var(--font-script)' }}
              >
                Ensemble pour une
                <br />
                agriculture durable
              </p>
              <svg
                viewBox="0 0 210 18"
                className="mx-auto mt-1 h-4 w-44 text-[#E6C84A]"
                fill="none"
              >
                <path
                  d="M4 13C56 4 132 3 206 10"
                  stroke="currentColor"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Vagues organiques vertes et jaunes caractéristiques en transition vers les 5 services */}
          <svg
            viewBox="0 0 1440 96"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[54px] w-full sm:h-[72px] lg:h-[86px]"
          >
            {/* Ruban jaune agricole à droite */}
            <path
              d="M940 96 C1130 78 1300 42 1440 10 L1440 96 Z"
              fill="#E6C84A"
            />
            {/* Ruban vert agricole gauche */}
            <path
              d="M0 18 C155 48 310 74 520 96 L0 96 Z"
              fill="#138A4B"
            />
            {/* Ruban vert lumineux secondaire */}
            <path
              d="M0 36 C140 60 280 80 460 96 L0 96 Z"
              fill="#75C943"
            />
            {/* Ruban vert lumineux droit */}
            <path
              d="M1010 96 C1185 82 1325 54 1440 28 L1440 96 Z"
              fill="#138A4B"
            />
            {/* Surface blanc cassé claire accueillant les 5 cartes */}
            <path
              d="M0 54 C240 88 490 96 720 94 C980 92 1220 74 1440 48 L1440 96 L0 96 Z"
              fill="#F2F8F0"
            />
          </svg>
        </section>

        {/* Carrousel automatique fluide (va-et-vient, pause au survol) de cartes informatives */}
        <section
          aria-labelledby="solutions-title"
          className="relative z-20 overflow-hidden bg-gradient-to-b from-[#F2F8F0] via-[#F7FBF4] to-[#EFF7EC] pt-7 sm:pt-9"
        >
          <div className="mx-auto max-w-[1440px] px-4 pb-8 sm:px-6 sm:pb-10 lg:px-8">
            <div className="mx-auto mb-5 max-w-2xl text-center sm:mb-6">
              <div className="inline-flex items-center justify-center gap-3">
                <span aria-hidden="true" className="hidden h-px w-10 bg-[#8BC19B] sm:block" />
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCF2D4] px-4 py-1 text-[13px] font-bold text-[#064B2E]">
                  <Leaf className="h-3.5 w-3.5 text-[#138A4B]" aria-hidden="true" />
                  <span>Nos solutions</span>
                </span>
                <span aria-hidden="true" className="hidden h-px w-10 bg-[#8BC19B] sm:block" />
              </div>

              <h2
                id="solutions-title"
                className="mt-3 text-[clamp(1.65rem,3vw,2.45rem)] font-extrabold leading-[1.15] tracking-tight text-[#064B2E]"
              >
                Des outils innovants pour une{' '}
                <span className="text-[#1F9E2E]">agriculture durable</span>
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#45534B] sm:text-[15.5px]">
                Découvrez nos fonctionnalités conçues pour accompagner les
                agriculteurs et renforcer le secteur agricole en Guinée.
              </p>
            </div>

            <div className="relative">
              <PillarsCarousel pillars={HERO_PILLARS} />
            </div>

            {showProfileReminder ? (
              <div
                role="status"
                aria-live="polite"
                className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#C6D8C7] bg-[#FBF9F2]/95 px-4 py-3 text-[#16261B] shadow-[0_6px_18px_-14px_rgba(11,77,34,0.18)] sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <p className="text-[13.5px] leading-snug text-[#2F4336]">
                  <span className="font-semibold text-[#0B4D22]">
                    Navigation libre activée.
                  </span>{' '}
                  {profiles.length === 0
                    ? 'Complétez votre profil métier lorsque vous souhaiterez accéder aux fonctionnalités dédiées.'
                    : 'Sélectionnez un profil actif lorsque vous souhaiterez utiliser ses fonctionnalités dédiées.'}
                </p>
                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    to={profiles.length === 0 ? '/profils/ajouter' : '/profils/selection'}
                    className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#0D6E23] px-4 text-[12.5px] font-semibold text-[#FBF9F2] transition-colors hover:bg-[#0B4D22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E23] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF9F2]"
                  >
                    <span>
                      {profiles.length === 0
                        ? 'Choisir un profil métier'
                        : 'Choisir un profil actif'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setReminderDismissed(true)}
                    aria-label="Choisir mon profil plus tard"
                    className="inline-flex h-9 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-[#C6D8C7] px-3 text-[12.5px] font-medium text-[#3F5345] transition-colors hover:border-[#0D6E23]/50 hover:text-[#0B4D22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E23] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF9F2]"
                  >
                    <span>Plus tard</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Vagues organiques inférieure jaune, vert lumineux et vert forêt vers À propos */}
          <svg
            viewBox="0 0 1440 58"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none block h-8 w-full sm:h-11"
          >
            <path d="M0 10 C220 34 480 48 820 36 C1120 26 1300 4 1440 8 L1440 58 L0 58 Z" fill="#F2DF2A" fillOpacity="0.92" />
            <path d="M0 24 C260 4 560 42 880 38 C1160 34 1320 18 1440 22 L1440 58 L0 58 Z" fill="#47C13C" />
            <path d="M0 36 C280 18 580 50 920 46 C1180 42 1340 28 1440 32 L1440 58 L0 58 Z" fill="#064B2E" />
            <path d="M0 48 C360 56 760 52 1140 50 C1280 49 1380 46 1440 44 L1440 58 L0 58 Z" fill="#F3EFE2" />
          </svg>
        </section>

        {/* Section À propos d'AGRO — fond beige naturel chaleureux */}
        <section
          id="a-propos"
          aria-labelledby="about-title"
          className="relative overflow-hidden border-y border-[#DDD6C2] bg-[#F3EFE2] pb-12 pt-14 sm:pt-16 lg:pb-14 lg:pt-16"
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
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

                <div className="mt-8 flex flex-wrap items-center gap-4">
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
                    className="absolute inset-y-0 left-0 right-4 rounded-tl-[72px] rounded-bl-[48px] rounded-tr-[28px] rounded-br-[28px] bg-gradient-to-br from-[#EAB308] via-[#65A30D] to-[#0B4D22] sm:rounded-tl-[110px] sm:rounded-bl-[72px] lg:rounded-tl-[175px] lg:rounded-bl-[96px]"
                  />

                  <div className="relative aspect-[16/10] overflow-hidden rounded-tl-[66px] rounded-bl-[44px] rounded-tr-[24px] rounded-br-[24px] bg-[#0B4D22] shadow-[0_24px_54px_-22px_rgba(7,59,26,0.36)] ring-4 ring-[#FBF9F2] sm:rounded-tl-[104px] sm:rounded-bl-[68px] lg:rounded-tl-[168px] lg:rounded-bl-[92px]">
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

            {/* Six profils prévus par la plateforme — carrousel horizontal automatique */}
            <div className="mt-10 border-t border-[#D8D1BD] pt-8 lg:mt-12">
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

              <ProfilesCarousel profiles={USER_PROFILES} />
            </div>
          </div>
        </section>

        {/* Section Nos services — vert agricole très clair */}
        <section
          id="services"
          aria-labelledby="services-title"
          className="border-b border-[#C6D8C7] bg-[#E4EFE5] py-14 lg:py-16"
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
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

        {/* Section Communauté — expérience immersive fidèle à la maquette AGRO */}
        <section
          id="communaute"
          aria-labelledby="community-title"
          className="relative overflow-hidden bg-[#023D25] pb-24 pt-20 text-[#F7F8F1] lg:pb-28 lg:pt-24"
        >
          {/* Photographie de fond de cultures verdoyantes + filtre vert forêt profond */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <img
              src={footerCropField}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover object-center opacity-44"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(112deg, rgba(2,61,37,0.94) 0%, rgba(6,75,46,0.82) 44%, rgba(12,92,44,0.62) 78%, rgba(2,61,37,0.74) 100%)',
              }}
            />
          </div>

          <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12 xl:gap-16">
              {/* Zone gauche : badge + titre + description + bouton + photo collaborative */}
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#138A4B] to-[#34AD3C] px-4 py-1.5 text-[13px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(117,201,67,0.65)] ring-1 ring-white/20">
                  <Users className="h-4 w-4 text-white" aria-hidden="true" />
                  <span>Communauté et entraide</span>
                </span>

                <h2
                  id="community-title"
                  className="mt-4 text-[clamp(2rem,3.6vw,2.95rem)] font-extrabold leading-[1.09] tracking-[-0.02em] text-[#F7F8F1]"
                >
                  Avancer collectivement face aux{' '}
                  <span className="text-[#8CE63C]">défis du terrain</span>
                </h2>

                <span
                  aria-hidden="true"
                  className="mt-4 block h-[3.5px] w-14 rounded-full bg-[#E6C84A]"
                />

                <p className="mt-4 max-w-[46ch] text-[15.5px] leading-[1.68] text-[#E4F2E7]">
                  Au-delà des transactions, AGRO structure la collaboration
                  entre exploitants, coopératives et ONG afin de rompre
                  l&apos;isolement rural et partager les bonnes pratiques.
                </p>

                <Link
                  to="/register"
                  className="mt-7 inline-flex h-12 items-center gap-2.5 rounded-full bg-gradient-to-r from-[#1FA22E] to-[#47C13C] px-6 text-[15px] font-bold text-white shadow-[0_12px_26px_-8px_rgba(71,193,60,0.6)] transition-all duration-150 hover:-translate-y-0.5 hover:from-[#168A25] hover:to-[#3AA832] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C84A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#023D25]"
                >
                  <Users className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>Préparer mon profil membre</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                {/* Photographie réelle d'acteurs agricoles collaborant sur tablette */}
                <div className="mt-9">
                  <div className="relative overflow-hidden rounded-[26px] rounded-tr-[72px] border-2 border-[#75C943]/55 bg-[#064B2E] p-1.5 shadow-[0_24px_54px_-18px_rgba(0,0,0,0.52)] sm:rounded-tr-[96px]">
                    <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] rounded-tr-[66px] sm:rounded-tr-[90px]">
                      <img
                        src={serviceConseils}
                        alt="Conseillère agronome et agriculteur africain échangeant autour d'une tablette dans un champ de maïs verdoyant"
                        loading="lazy"
                        className="h-full w-full object-cover object-[50%_18%]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Zone droite : 4 grandes cartes communautaires crème numérotées */}
              <div className="lg:col-span-7">
                <ol className="space-y-4 sm:space-y-5">
                  {COMMUNITY_PILLARS.map((pillar, index) => {
                    const Icon = COMMUNITY_CARD_ICONS[index] ?? Users;
                    const badgeNumber = pillar.number.replace(/\.$/, '');
                    return (
                      <li key={pillar.title}>
                        <Link
                          to="/register"
                          className="group flex items-center gap-3.5 rounded-[24px] border border-[#DCE8DA] bg-[#F7F8F1] px-4 py-4 text-[#16261B] shadow-[0_14px_34px_-16px_rgba(2,61,37,0.52)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#75C943] hover:shadow-[0_20px_40px_-18px_rgba(2,61,37,0.62)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C84A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#023D25] sm:gap-5 sm:px-6 sm:py-5"
                        >
                          {/* Badge numéro vert forêt */}
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#064B2E] text-[12.5px] font-extrabold tabular-nums text-white shadow-xs sm:h-9 sm:w-9 sm:text-[13px]">
                            {badgeNumber}
                          </span>

                          {/* Cercle icône vert clair */}
                          <span className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#D3F0CA] text-[#064B2E] transition-colors duration-200 group-hover:bg-[#BEE9B0] sm:flex lg:h-[68px] lg:w-[68px]">
                            <Icon className="h-7 w-7" strokeWidth={1.9} aria-hidden="true" />
                          </span>

                          {/* Séparateur vertical discret */}
                          <span
                            aria-hidden="true"
                            className="hidden h-14 w-px shrink-0 bg-[#C4DAC2] sm:block"
                          />

                          {/* Contenu éditorial */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 sm:block">
                              <Icon
                                className="h-4.5 w-4.5 shrink-0 text-[#138A4B] sm:hidden"
                                aria-hidden="true"
                              />
                              <h3 className="text-[16.5px] font-extrabold leading-snug text-[#064B2E] sm:text-[18.5px]">
                                {pillar.title}
                              </h3>
                            </div>
                            <p className="mt-1 text-[13.5px] leading-[1.58] text-[#45534B] sm:text-[14.5px]">
                              {pillar.description}
                            </p>
                          </div>

                          {/* Flèche circulaire d'accès */}
                          <span
                            aria-hidden="true"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D7F0CE] text-[#064B2E] transition-all duration-200 group-hover:translate-x-0.5 group-hover:bg-[#138A4B] group-hover:text-white"
                          >
                            <ChevronRight className="h-4.5 w-4.5" strokeWidth={2.5} />
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>

          {/* Vagues organiques inférieure verte & jaune vers Conseils agricoles */}
          <svg
            viewBox="0 0 1440 76"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[44px] w-full sm:h-[58px] lg:h-[68px]"
          >
            <path
              d="M780 76 C990 12 1210 4 1440 34 L1440 76 Z"
              fill="#E6C84A"
            />
            <path
              d="M680 76 C940 20 1190 22 1440 50 L1440 76 Z"
              fill="#138A4B"
            />
            <path
              d="M0 44 C260 68 560 44 860 36 C1120 28 1300 42 1440 62 L1440 76 L0 76 Z"
              fill="#F3EFE2"
            />
          </svg>
        </section>

        {/* Section Conseils agricoles — reproduction fidèle de la maquette */}
        <ConseilsSection id="conseils" />

        {/* Section Contact dédiée — vert très clair harmonisé */}
        <ContactSection id="contact" />
      </main>

      {/* Pied de page AGRO */}
      <Footer />
    </div>
  );
}
