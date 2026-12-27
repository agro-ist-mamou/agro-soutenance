import {
  Briefcase,
  ExternalLink,
  GraduationCap,
  Handshake,
  Home,
  Info,
  KeyRound,
  Leaf,
  LogIn,
  Mail,
  MapPin,
  Sprout,
  TrendingUp,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import { Link } from 'react-router';
import footerFieldBg from '@/assets/images/footer-crop-field.jpg';

// Liens vérifiés correspondant exclusivement à des sections existantes sur /
const PLATFORM_LINKS = [
  { label: 'Accueil', to: '/', icon: Home },
  { label: 'À propos', to: '/#a-propos', icon: Info },
  { label: 'Nos services', to: '/#services', icon: Briefcase },
  { label: 'Communauté', to: '/#communaute', icon: Users },
  { label: 'Conseils agricoles', to: '/#conseils', icon: Sprout },
  { label: 'Contact', to: '/#contact', icon: Mail },
];

// Liens vérifiés correspondant exclusivement à des routes actives dans router.jsx
const ACCOUNT_LINKS = [
  { label: 'Se connecter', to: '/login', icon: LogIn },
  { label: 'Créer un compte', to: '/register', icon: UserPlus },
  { label: 'Mot de passe oublié', to: '/forgot-password', icon: KeyRound },
  { label: 'Mon compte', to: '/compte', icon: User },
];

// Piliers de la marque AGRO affichés sous la présentation
const BRAND_PILLARS = [
  { label: 'Innovation', sub: 'agricole', icon: Leaf },
  { label: 'Solidarité', sub: 'paysanne', icon: Handshake },
  { label: 'Développement', sub: 'durable', icon: TrendingUp },
];

function AgroLeafEmblem() {
  return (
    <svg
      viewBox="0 0 88 76"
      className="h-14 w-16 shrink-0 sm:h-16 sm:w-[74px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="agroLeafBright" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#B8FF2E" />
          <stop offset="55%" stopColor="#5CD61B" />
          <stop offset="100%" stopColor="#1B8F27" />
        </linearGradient>
        <linearGradient id="agroLeafDeep" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#9DF320" />
          <stop offset="100%" stopColor="#157A25" />
        </linearGradient>
      </defs>
      {/* Feuille gauche */}
      <path
        d="M37 46C18 42 7 29 5 9c18 1 32 10 38 28 1 3-2 10-6 9z"
        fill="url(#agroLeafBright)"
      />
      {/* Feuille droite */}
      <path
        d="M42 44C44 21 56 8 81 3c1 22-8 38-31 44-5 1-8 0-8-3z"
        fill="url(#agroLeafDeep)"
      />
      {/* Sillons agricoles courbés */}
      <path
        d="M9 53c14-11 33-15 56-10-14 4-28 9-40 19-6-1-12-4-16-9z"
        fill="#6CE01F"
      />
      <path
        d="M19 66c13-11 30-16 51-15-10 10-25 18-42 20-4-1-7-3-9-5z"
        fill="#22A82C"
      />
      <path
        d="M36 73c12-6 23-12 34-18-5 10-16 17-34 18z"
        fill="#8EF024"
        opacity="0.85"
      />
    </svg>
  );
}

function GithubMark({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-1.05-.01-1.9-2.78.62-3.37-1.2-3.37-1.2-.46-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.63-1.37-2.22-.26-4.55-1.14-4.55-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05a9.35 9.35 0 0 1 5 0c1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2z" />
    </svg>
  );
}

function SectionHeading({ icon: Icon, title }) {
  return (
    <div className="mb-5">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#89EE22] to-[#1FA427] text-white shadow-[0_6px_18px_-4px_rgba(116,227,30,0.65)]"
        >
          <Icon className="h-[18px] w-[18px] stroke-[2.2]" />
        </span>
        <h2 className="text-[19px] font-bold tracking-[0.01em] text-white">
          {title}
        </h2>
      </div>
      <div
        aria-hidden="true"
        className="mt-2.5 ml-12 h-[2px] w-24 rounded-full bg-gradient-to-r from-[#8CEE26] via-[#2AB52E]/60 to-transparent"
      />
    </div>
  );
}

export function Footer({ id }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      id={id}
      aria-label="Pied de page AGRO"
      className="relative z-20 overflow-hidden border-t border-[#72DF28]/35 bg-[#032510] text-white"
    >
      {/* Arrière-plan principal (sans la barre de copyright) pour ancrer le halo et les feuilles */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        >
          <img
            src={footerFieldBg}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-y-0 right-0 h-full w-full object-cover object-[80%_35%] sm:w-[80%] lg:w-[64%]"
          />

          {/* Dégradé diagonal vert forêt garantissant un contraste net sur chaque colonne */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(102deg, #021E0C 0%, #032610 38%, rgba(4, 42, 18, 0.88) 55%, rgba(6, 56, 23, 0.48) 76%, rgba(6, 48, 20, 0.24) 100%)',
            }}
          />

          {/* Voile supplémentaire sur mobile/tablette pour lisibilité parfaite du texte */}
          <div className="absolute inset-0 bg-[#032510]/65 lg:bg-transparent" />

          {/* Rubans diagonaux décoratifs vert émeraude translucides */}
          <div className="absolute -left-24 top-0 h-[140%] w-40 -rotate-[22deg] bg-gradient-to-b from-[#54D62C]/25 via-[#1C8E26]/12 to-transparent" />
          <div className="hidden lg:block absolute right-[21%] -top-12 h-[150%] w-16 rotate-[24deg] bg-gradient-to-b from-[#A8F24A]/18 via-[#26A635]/10 to-transparent" />
          <div className="hidden lg:block absolute right-[13%] -top-16 h-[160%] w-24 rotate-[24deg] bg-gradient-to-b from-white/12 via-[#64DE34]/10 to-transparent" />

          {/* Halo vert lumineux posé exactement sur le bord inférieur du bloc principal */}
          <div
            className="absolute inset-x-0 bottom-0 h-28"
            style={{
              background:
                'radial-gradient(ellipse 38% 100% at 32% 100%, rgba(124, 232, 34, 0.30), transparent 75%)',
            }}
          />

          {/* Petite pousse décorative posée exactement en bas à gauche */}
          <svg
            viewBox="0 0 110 92"
            className="hidden sm:block absolute -bottom-2 left-0 h-20 w-24 opacity-95"
          >
            <path
              d="M4 86C14 60 32 45 58 43c-6 22-22 39-54 43z"
              fill="#56CE1D"
            />
            <path
              d="M28 74C30 50 42 35 66 28c1 22-9 40-38 46z"
              fill="#8FF026"
            />
            <path
              d="M8 78C4 56 10 40 24 28c8 16 4 36-16 50z"
              fill="#32AD22"
            />
          </svg>
        </div>

        {/* Corps principal à 4 colonnes */}
        <div className="relative z-10 mx-auto max-w-[1360px] px-5 pb-12 pt-12 sm:px-8 sm:pt-14 lg:px-10 lg:pb-14 lg:pt-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.9fr_0.9fr_1.15fr] lg:gap-0">
          {/* Colonne 1 : Identité AGRO & 3 piliers */}
          <div className="lg:pr-8">
            <Link
              to="/"
              className="group inline-flex items-center gap-3.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635] focus-visible:ring-offset-2 focus-visible:ring-offset-[#032510]"
            >
              <AgroLeafEmblem />
              <div className="min-w-0">
                <span className="block text-[36px] font-extrabold leading-none tracking-[0.03em] text-white sm:text-[42px]">
                  AGRO
                </span>
                <span className="mt-1.5 block text-[14px] italic leading-snug text-[#E2F5E6] sm:text-[15px]">
                  Ensemble pour une
                  <br />
                  agriculture durable
                </span>
                <span
                  aria-hidden="true"
                  className="mt-2 block h-[2px] w-24 rounded-full bg-gradient-to-r from-[#8CEE26] via-[#2BB62E]/70 to-transparent"
                />
              </div>
            </Link>

            <p className="mt-6 max-w-[34ch] text-[14.5px] leading-[1.68] text-[#E6F4E9]">
              AGRO est une plateforme numérique conçue à l&apos;IST Mamou pour
              promouvoir une agriculture moderne, innovante et durable en
              Guinée.
            </p>

            {/* 3 piliers avec séparateurs verticaux */}
            <div className="mt-7 grid max-w-[340px] grid-cols-3">
              {BRAND_PILLARS.map((pillar, index) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.label}
                    className={`flex flex-col items-center px-2 text-center ${
                      index > 0 ? 'border-l border-[#84E332]/40' : ''
                    }`}
                  >
                    <Icon
                      className="h-6 w-6 text-[#9CF22D]"
                      aria-hidden="true"
                    />
                    <span className="mt-2 text-[12px] font-medium leading-[1.3] text-[#F1FAF3]">
                      {pillar.label}
                      <span className="block">{pillar.sub}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Colonne 2 : Navigation */}
          <nav
            aria-label="Navigation du pied de page"
            className="lg:border-l lg:border-[#7FE030]/28 lg:px-8"
          >
            <SectionHeading icon={Leaf} title="Navigation" />
            <ul className="space-y-3">
              {PLATFORM_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="group inline-flex items-center gap-3 rounded-sm text-[15px] text-[#ECF8EE] transition-colors duration-150 hover:text-[#B4FF47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635]"
                    >
                      <Icon
                        className="h-[17px] w-[17px] shrink-0 text-white transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#9EF32D]"
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Colonne 3 : Espace membre */}
          <nav
            aria-label="Accès à l'espace membre"
            className="lg:border-l lg:border-[#7FE030]/28 lg:px-8"
          >
            <SectionHeading icon={Users} title="Espace membre" />
            <ul className="space-y-3">
              {ACCOUNT_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="group inline-flex items-center gap-3 rounded-sm text-[15px] text-[#ECF8EE] transition-colors duration-150 hover:text-[#B4FF47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635]"
                    >
                      <Icon
                        className="h-[17px] w-[17px] shrink-0 text-white transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#9EF32D]"
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Colonne 4 : Informations réelles du projet */}
          <div className="lg:border-l lg:border-[#7FE030]/28 lg:pl-8">
            <SectionHeading icon={Info} title="Informations" />
            <ul className="divide-y divide-[#8EEB34]/22 text-[15px] text-[#F1FAF3]">
              <li className="flex items-start gap-3.5 pb-4">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-white"
                  aria-hidden="true"
                />
                <span className="leading-[1.45]">
                  IST Mamou,
                  <span className="block">Mamou, Guinée</span>
                </span>
              </li>

              <li className="flex items-start gap-3.5 py-4">
                <GraduationCap
                  className="mt-0.5 h-5 w-5 shrink-0 text-white"
                  aria-hidden="true"
                />
                <span className="leading-[1.45]">
                  Projet Licence
                  <span className="block">Génie Informatique</span>
                </span>
              </li>

              <li className="flex items-start gap-3.5 pt-4">
                <GithubMark className="mt-0.5 h-5 w-5 shrink-0 text-white" />
                <div className="min-w-0 leading-[1.45]">
                  <span className="block font-medium text-white">
                    Dépôt GitHub du groupe
                  </span>
                  <a
                    href="https://github.com/agro-ist-mamou/agro-soutenance"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-block rounded-sm text-[13.5px] leading-[1.45] text-[#A8F338] transition-colors duration-150 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635]"
                  >
                    <span className="block">https://github.com/</span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <span>agro-ist-mamou/agro-soutenance</span>
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    </span>
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
      </div>

      {/* Barre de copyright inférieure avec filet lumineux vert clair */}
      <div className="relative z-10 border-t border-[#72DF28]/55 bg-[#02190A]/92 shadow-[0_-4px_22px_-8px_rgba(124,234,34,0.55)]">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-3.5 px-5 py-4 text-center text-[13.5px] text-[#EAF7EC] sm:px-8 lg:flex-row lg:gap-6 lg:text-left lg:px-10">
          <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-4">
            <p className="tabular-nums whitespace-nowrap">
              ©{' '}
              <strong className="font-semibold text-[#9AF228]">
                {currentYear} AGRO
              </strong>{' '}
              — Tous droits réservés.
            </p>
            <span
              aria-hidden="true"
              className="hidden h-4 w-[2px] rounded-full bg-[#8CEB27] sm:inline-block"
            />
            <p className="text-[#E0F2E4]">
              IST Mamou — Projet Licence Génie Informatique
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#72DF28]/55 bg-[#053015]/80 px-4 py-1.5 text-[13px] italic text-[#ECF9EE]">
              <Leaf
                className="h-4 w-4 shrink-0 text-[#9AF228]"
                aria-hidden="true"
              />
              <span>Pour une agriculture durable</span>
            </span>

            <span
              aria-hidden="true"
              className="hidden items-center gap-1.5 sm:inline-flex"
            >
              <span className="h-4 w-2 -skew-x-[26deg] bg-[#8DF024]" />
              <span className="h-4 w-2 -skew-x-[26deg] bg-[#64D61E]" />
              <span className="h-4 w-2 -skew-x-[26deg] bg-[#36A822]" />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
