import {
  ChevronRight,
  Leaf,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router';
import footerCropField from '@/assets/images/footer-crop-field.jpg';
import logoAgro from '@/assets/images/logo-agro.png';

const QUICK_LINKS = [
  { label: 'Accueil', to: '/' },
  { label: 'À propos', to: '/#a-propos' },
  { label: 'Services', to: '/#services' },
  { label: 'Contact', to: '/#contact' },
];

const SUPPORT_EMAIL = 'support@agro.gn';
const SUPPORT_PHONE_DISPLAY = '+224 620 00 00 00';
const SUPPORT_PHONE_HREF = 'tel:+224620000000';
const WOMAN_FARMER_PHOTO = '/maquettes/lot2-profils/assets/agriculteur.jpg';

const SOCIAL_NETWORKS = [
  {
    id: 'facebook',
    label: 'Facebook',
    path: 'M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v6h3v-6h3l1-3h-4v-2c0-.6.4-1 1-1z',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    path: 'M6.5 8.5A1.5 1.5 0 1 1 6.5 5.5a1.5 1.5 0 0 1 0 3ZM5 10h3v9H5v-9Zm5 0h2.8v1.3h.1c.4-.8 1.4-1.6 3-1.6 3.1 0 3.7 2 3.7 4.7V19h-3v-4c0-1 0-2.2-1.4-2.2s-1.6 1-1.6 2.1V19h-3v-9Z',
  },
  {
    id: 'x',
    label: 'X',
    path: 'M17.5 4h2.9l-6.3 7.2L21.5 20h-5.8l-4.5-5.9L6 20H3.1l6.7-7.7L2.8 4h6l4.1 5.4L17.5 4Zm-1 14.3h1.6L7.9 5.6H6.2l10.3 12.7Z',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    path: 'M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z',
  },
];

function ColumnBadge({ icon: Icon }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#75C943] to-[#138A4B] text-white shadow-[0_8px_18px_-6px_rgba(117,201,67,0.55)] ring-2 ring-white/15"
    >
      <Icon className="h-5 w-5" strokeWidth={2.2} />
    </span>
  );
}

export function Footer({ id }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      id={id}
      aria-label="Pied de page AGRO"
      className="relative z-20 overflow-hidden bg-[#023D25] text-[#EFF6EF]"
    >
      {/* Arrière-plan agricole réel recouvert d'un filtre vert forêt profond */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src={footerCropField}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover object-bottom opacity-38"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(2,61,37,0.96) 0%, rgba(4,66,40,0.90) 42%, rgba(6,75,46,0.82) 72%, rgba(12,92,44,0.74) 100%)',
          }}
        />
      </div>

      {/* Courbe organique supérieure verte lumineuse */}
      <svg
        viewBox="0 0 1440 44"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none relative z-10 block h-8 w-full sm:h-10"
      >
        <path
          d="M0 0 L1440 0 L1440 24 C1220 4 930 2 620 18 C360 32 140 34 0 18 Z"
          fill="#E4EFE5"
        />
        <path
          d="M980 8 C1170 4 1320 12 1440 26 L1440 16 C1320 4 1170 0 980 8 Z"
          fill="#75C943"
        />
      </svg>

      {/* Corps principal institutionnel : photo agricultrice guinéenne + 4 colonnes */}
      <div className="relative z-10 mx-auto max-w-[1400px] px-5 pb-14 pt-6 sm:px-8 lg:px-10 lg:pb-16 lg:pt-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[240px_1fr] lg:items-center lg:gap-8 xl:grid-cols-[270px_1fr] xl:gap-10">
          {/* Portrait authentique d'une agricultrice guinéenne intégré dans un cadre courbe */}
          <div className="mx-auto w-full max-w-[260px] lg:mx-0">
            <div className="relative overflow-hidden rounded-[26px] border-2 border-[#75C943]/45 bg-[#064B2E] p-1.5 shadow-[0_22px_48px_-16px_rgba(0,0,0,0.45)] lg:rounded-br-[64px] lg:rounded-tl-[64px]">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] lg:aspect-[4/4.4] lg:rounded-br-[58px] lg:rounded-tl-[58px]">
                <img
                  src={WOMAN_FARMER_PHOTO}
                  alt="Agricultrice guinéenne souriante dans une rizière verdoyante"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#023D25]/65 to-transparent"
                />
              </div>
            </div>
          </div>

          {/* Quatre colonnes équilibrées séparées par de fines lignes verticales */}
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.85fr_1fr_0.95fr] lg:gap-0">
            {/* Colonne 1 – Identité AGRO */}
            <div className="lg:border-r lg:border-white/15 lg:pr-7">
              <Link
                to="/"
                className="inline-flex items-center rounded-2xl bg-[#F7F8F1] px-3.5 py-2 shadow-[0_8px_20px_-8px_rgba(0,0,0,0.35)] transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C84A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#023D25]"
              >
                <img
                  src={logoAgro}
                  alt="AGRO — Accueil"
                  className="h-9 w-auto object-contain"
                />
              </Link>

              <p className="mt-3.5 text-[14.5px] font-semibold text-[#D6F0C8]">
                Cultivons un avenir durable
              </p>
              <span
                aria-hidden="true"
                className="mt-2.5 block h-[3px] w-10 rounded-full bg-[#75C943]"
              />

              <p className="mt-3.5 max-w-[34ch] text-[14px] leading-[1.68] text-[#D7E8DC]">
                La plateforme numérique dédiée aux services agricoles et à la
                mise en relation des acteurs du secteur en Guinée.
              </p>

              <Link
                to="/#a-propos"
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#138A4B] to-[#3FB83E] px-6 text-[14px] font-bold text-white shadow-[0_10px_22px_-8px_rgba(63,184,62,0.55)] transition-all duration-150 hover:-translate-y-0.5 hover:from-[#107640] hover:to-[#329F31] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C84A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#023D25]"
              >
                <span>En savoir plus</span>
                <ChevronRight className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
              </Link>
            </div>

            {/* Colonne 2 – Liens Rapides */}
            <nav
              aria-label="Liens rapides"
              className="lg:border-r lg:border-white/15 lg:px-7"
            >
              <ColumnBadge icon={Zap} />
              <h2 className="mt-3 text-[17px] font-extrabold tracking-tight text-white">
                Liens Rapides
              </h2>
              <span
                aria-hidden="true"
                className="mt-2 block h-[3px] w-9 rounded-full bg-[#75C943]"
              />

              <ul className="mt-4 space-y-2.5">
                {QUICK_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="group inline-flex items-center gap-2 rounded-sm text-[14.5px] font-medium text-[#E0EFE4] transition-colors duration-150 hover:text-[#B9F291] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C84A]"
                    >
                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-[#75C943] transition-transform duration-150 group-hover:translate-x-0.5"
                        strokeWidth={2.6}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Colonne 3 – Contact */}
            <div className="lg:border-r lg:border-white/15 lg:px-7">
              <ColumnBadge icon={Mail} />
              <h2 className="mt-3 text-[17px] font-extrabold tracking-tight text-white">
                Contact
              </h2>
              <span
                aria-hidden="true"
                className="mt-2 block h-[3px] w-9 rounded-full bg-[#75C943]"
              />

              <ul className="mt-4 space-y-3.5 text-[14.5px] font-medium text-[#E0EFE4]">
                <li className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#75C943]"
                    aria-hidden="true"
                  />
                  <span>Mamou, Guinée</span>
                </li>
                <li>
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="inline-flex items-center gap-2.5 rounded-sm transition-colors duration-150 hover:text-[#B9F291] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C84A]"
                  >
                    <Mail
                      className="h-4.5 w-4.5 shrink-0 text-[#75C943]"
                      aria-hidden="true"
                    />
                    <span className="break-all">{SUPPORT_EMAIL}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={SUPPORT_PHONE_HREF}
                    className="inline-flex items-center gap-2.5 rounded-sm transition-colors duration-150 hover:text-[#B9F291] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C84A]"
                  >
                    <Phone
                      className="h-4.5 w-4.5 shrink-0 text-[#75C943]"
                      aria-hidden="true"
                    />
                    <span>{SUPPORT_PHONE_DISPLAY}</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Colonne 4 – Réseaux Sociaux */}
            <div className="lg:pl-7">
              <ColumnBadge icon={Users} />
              <h2 className="mt-3 text-[17px] font-extrabold tracking-tight text-white">
                Réseaux Sociaux
              </h2>
              <span
                aria-hidden="true"
                className="mt-2 block h-[3px] w-9 rounded-full bg-[#75C943]"
              />

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {SOCIAL_NETWORKS.map((network) => (
                  <button
                    key={network.id}
                    type="button"
                    aria-label={`${network.label} (bientôt disponible)`}
                    title={`${network.label} — bientôt disponible`}
                    aria-disabled="true"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#3FB83E] to-[#138A4B] text-white shadow-[0_6px_14px_-6px_rgba(117,201,67,0.65)] ring-1 ring-white/20 transition-transform duration-150 hover:-translate-y-0.5 hover:from-[#54CC4F] hover:to-[#138A4B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C84A]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-[17px] w-[17px]"
                      aria-hidden="true"
                    >
                      <path d={network.path} />
                    </svg>
                  </button>
                ))}
              </div>

              <div className="mt-4 border-t border-white/15 pt-3.5">
                <p className="text-[13px] italic leading-relaxed text-[#CFE4D4]">
                  Suivez l&apos;actualité et les nouveautés d&apos;AGRO.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bande inférieure décorative : vagues jaunes/vertes + silhouette tracteur + copyright */}
      <div className="relative z-10">
        {/* Silhouette tracteur discrète sur la colline verte à droite */}
        <svg
          viewBox="0 0 120 72"
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[72px] right-6 z-20 hidden h-11 w-auto text-[#043922] drop-shadow-[0_2px_4px_rgba(0,0,0,0.28)] sm:right-12 sm:block lg:bottom-[76px] lg:right-16 lg:h-13"
          fill="currentColor"
        >
          <path d="M58 14h24c3 0 5 2 6 5l4 15h8c5 0 9 4 9 9v6H94a15 15 0 0 0-28 0H46a18 18 0 0 0-34-6H6v-8h10l6-12h24V22c0-4 4-8 12-8Zm4 7v13h23l-3-11c0-1-1-2-2-2H62Z" />
          <circle cx="28" cy="50" r="16" />
          <circle cx="28" cy="50" r="7" fill="#75C943" fillOpacity="0.8" />
          <circle cx="80" cy="54" r="12" />
          <circle cx="80" cy="54" r="5" fill="#75C943" fillOpacity="0.8" />
          <rect x="92" y="18" width="4" height="16" rx="2" />
        </svg>

        {/* Vagues organiques jaune et verte au-dessus de la barre de copyright */}
        <svg
          viewBox="0 0 1440 52"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none relative z-10 block h-9 w-full sm:h-12"
        >
          {/* Vague jaune à gauche */}
          <path
            d="M0 10 C120 14 235 32 380 52 L0 52 Z"
            fill="#E6C84A"
          />
          {/* Vague verte lumineuse superposée à gauche */}
          <path
            d="M0 24 C115 26 215 38 335 52 L0 52 Z"
            fill="#34AD3C"
          />
          {/* Vague colline verte à droite */}
          <path
            d="M1040 52 C1170 40 1300 20 1440 6 L1440 52 Z"
            fill="#75C943"
          />
          <path
            d="M1090 52 C1210 42 1320 26 1440 14 L1440 52 Z"
            fill="#138A4B"
          />
          {/* Bande principale vert très profond */}
          <path
            d="M0 36 C280 52 720 44 1090 48 C1245 50 1355 44 1440 36 L1440 52 L0 52 Z"
            fill="#022C1A"
          />
        </svg>

        {/* Barre de fermeture élégante */}
        <div className="relative z-10 border-t border-[#75C943]/25 bg-[#022C1A]">
          <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-center gap-2.5 px-4 py-4 text-center sm:flex-row sm:gap-6 sm:px-8">
            <p className="inline-flex items-center gap-2 text-[13px] font-medium text-[#E5F2E7] sm:text-[13.5px]">
              <span className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center">
                <ShieldCheck className="h-5 w-5 text-white" strokeWidth={1.9} aria-hidden="true" />
                <Lock className="absolute h-2.5 w-2.5 text-white" strokeWidth={2.5} aria-hidden="true" />
              </span>
              <span>© {currentYear} AGRO — Tous droits réservés.</span>
            </p>

            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-white/30 sm:block"
            />

            <p className="inline-flex items-center justify-center gap-1.5 text-[12.5px] italic leading-snug text-[#D2EAD5] sm:gap-2 sm:text-[13.5px]">
              <Leaf className="h-4 w-4 shrink-0 text-[#75C943] sm:h-4.5 sm:w-4.5" aria-hidden="true" />
              <span>Ensemble pour une agriculture innovante et durable</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
