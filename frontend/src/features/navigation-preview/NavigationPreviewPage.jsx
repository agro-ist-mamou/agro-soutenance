import { useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowLeft,
  ArrowLeftRight,
  Bell,
  BookOpen,
  ChevronDown,
  CloudSun,
  Home,
  LayoutGrid,
  LifeBuoy,
  LogIn,
  Menu,
  MessageCircle,
  Settings,
  Sprout,
  Tractor,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import logoUrl from '@/assets/images/logo-agro.png';
import { AuthenticatedNavbar } from '@/components/navigation/AuthenticatedNavbar.jsx';
import { Footer } from '@/components/navigation/Footer.jsx';
import { PublicNavbar } from '@/components/navigation/PublicNavbar.jsx';
import {
  ARCHITECTURE_COLUMNS,
  AUTHENTICATED_NAV_GROUPS,
  MOBILE_BOTTOM_TABS,
  OPTIONAL_MODULES,
  PUBLIC_NAV_ITEMS,
} from '@/components/navigation/navigationSchema.js';

const VIEW_TABS = [
  { id: 'all', label: 'Vue complète' },
  { id: 'public', label: 'Publique' },
  { id: 'auth', label: 'Connectée' },
  { id: 'mobile', label: 'Mobile' },
];

const MOBILE_TAB_ICONS = {
  accueil: Home,
  services: LayoutGrid,
  messages: MessageCircle,
  alertes: Bell,
  profil: User,
};

const PUBLIC_MOBILE_ICONS = {
  accueil: Home,
  services: LayoutGrid,
  communaute: Users,
  aide: LifeBuoy,
};

const QUICK_TILES = [
  {
    id: 'location',
    label: "Location d'engins",
    subtitle: 'Catalogue & réservation',
    icon: Tractor,
  },
  {
    id: 'troc',
    label: 'Troc agricole',
    subtitle: 'Offres & demandes',
    icon: ArrowLeftRight,
  },
  {
    id: 'conseils',
    label: 'Conseils IA & météo',
    subtitle: 'Alertes & audio',
    icon: Sprout,
  },
  {
    id: 'journal',
    label: 'Journal agricole',
    subtitle: 'Suivi hors ligne',
    icon: BookOpen,
  },
];

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2';

function PhoneFrame({ title, subtitle, children }) {
  return (
    <div className="flex flex-col items-center">
      <div className="mb-3 text-center">
        <h3 className="text-agro-body font-bold text-[#10261A]">{title}</h3>
        <p className="mt-0.5 text-agro-meta text-slate-600">{subtitle}</p>
      </div>
      <div className="w-full max-w-85 overflow-hidden rounded-[2.2rem] border-[6px] border-[#0E2819] bg-[#F4F9F5] shadow-[0_22px_50px_-24px_rgba(20,83,45,0.45)]">
        <div
          aria-hidden="true"
          className="flex h-6 items-center justify-center bg-[#0E2819]"
        >
          <span className="h-1.5 w-16 rounded-full bg-white/25" />
        </div>
        {children}
      </div>
    </div>
  );
}

function PublicMobileFrame() {
  const [menuOpen, setMenuOpen] = useState(true);
  const [expandedId, setExpandedId] = useState('services');

  return (
    <PhoneFrame
      title="Mobile public"
      subtitle="Menu hamburger et rubriques en accordéon"
    >
      <div className="flex h-155 flex-col bg-[#F4F9F5]">
        <div className="flex h-15 shrink-0 items-center justify-between border-b border-[#DCE8DF] bg-white px-4">
          <img
            src={logoUrl}
            alt="AGRO"
            className="h-8 w-auto object-contain"
          />
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label={
              menuOpen
                ? 'Fermer le menu mobile public'
                : 'Ouvrir le menu mobile public'
            }
            onClick={() => setMenuOpen((open) => !open)}
            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#14532D] text-white ${FOCUS}`}
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {menuOpen ? (
            <div className="rounded-2xl border border-[#DCE8DF] bg-white p-3 shadow-sm">
              <ul className="space-y-1">
                {PUBLIC_NAV_ITEMS.map((item) => {
                  const Icon = PUBLIC_MOBILE_ICONS[item.id] ?? LayoutGrid;
                  const hasChildren = Array.isArray(item.items);
                  const expanded = expandedId === item.id;

                  if (!hasChildren) {
                    return (
                      <li key={item.id}>
                        <div className="flex min-h-10.5 items-center gap-2.5 rounded-xl px-3 text-agro-ui font-semibold text-[#10261A]">
                          <Icon
                            className="h-4 w-4 text-[#14532D]"
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </div>
                      </li>
                    );
                  }

                  return (
                    <li
                      key={item.id}
                      className="rounded-xl border border-slate-100"
                    >
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() =>
                          setExpandedId((current) =>
                            current === item.id ? null : item.id,
                          )
                        }
                        className={`flex min-h-10.5 w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 text-agro-ui font-semibold text-[#10261A] hover:bg-[#ECF7EE] ${FOCUS}`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon
                            className="h-4 w-4 text-[#14532D]"
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-slate-500 transition-transform ${
                            expanded ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {expanded ? (
                        <ul className="space-y-1 px-3 pb-2.5">
                          {item.items.map((sub) => (
                            <li
                              key={sub.id}
                              className="flex items-center justify-between gap-2 text-agro-caption text-slate-600"
                            >
                              <span>{sub.label}</span>
                              {sub.status === 'soon' ? (
                                <span className="shrink-0 text-agro-caption text-slate-400">
                                  Bientôt
                                </span>
                              ) : null}
                            </li>
                          ))}
                          {item.id === 'services' ? (
                            <li className="mt-1 rounded-lg border border-dashed border-amber-300 bg-amber-50/70 px-2.5 py-1.5 text-agro-caption text-amber-900">
                              Facultatif :{' '}
                              {OPTIONAL_MODULES.map((m) => m.label).join(' · ')}
                            </li>
                          ) : null}
                          {item.accessNote ? (
                            <li className="pt-1 text-agro-caption leading-snug text-amber-800">
                              {item.accessNote}
                            </li>
                          ) : null}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-3 grid gap-2 border-t border-slate-100 pt-3">
                <Link
                  to="/login"
                  className={`flex min-h-10.5 items-center justify-center gap-2 rounded-full border border-[#14532D] text-agro-meta font-semibold text-[#14532D] hover:bg-[#ECF7EE] ${FOCUS}`}
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Connexion</span>
                </Link>
                <Link
                  to="/register"
                  className={`flex min-h-10.5 items-center justify-center gap-2 rounded-full bg-[#14532D] text-agro-meta font-semibold text-white hover:bg-[#166534] ${FOCUS}`}
                >
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Créer un compte</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-95 flex-col items-center justify-center rounded-2xl border border-dashed border-[#CBE0CF] bg-white/70 p-6 text-center">
              <p className="text-agro-ui font-semibold text-[#14532D]">
                Menu replié
              </p>
              <p className="mt-1 text-agro-caption text-slate-600">
                Touchez le bouton vert en haut à droite pour ouvrir la
                navigation publique en accordéon.
              </p>
            </div>
          )}
        </div>
      </div>
    </PhoneFrame>
  );
}

function ConnectedAccordionFrame() {
  const [expandedId, setExpandedId] = useState('activites');

  return (
    <PhoneFrame
      title="Menu mobile connecté"
      subtitle="Accordéon complet des 13 rubriques"
    >
      <div className="flex h-155 flex-col bg-[#F4F9F5]">
        <div className="flex shrink-0 items-center justify-between bg-[#14532D] px-4 py-3 text-white">
          <div>
            <p className="text-agro-ui font-bold">Membre AGRO (aperçu)</p>
            <p className="text-agro-caption text-emerald-100">
              13 rubriques · mode statique
            </p>
          </div>
          <Settings className="h-4 w-4 text-emerald-200" aria-hidden="true" />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <ul className="space-y-1.5">
            {AUTHENTICATED_NAV_GROUPS.map((group) => {
              const hasDropdown = Array.isArray(group.sections);
              const expanded = expandedId === group.id;

              if (!hasDropdown) {
                return (
                  <li key={group.id}>
                    <div className="flex min-h-10.5 items-center justify-between rounded-xl bg-[#E6F4E8] px-3 text-agro-meta font-semibold text-[#14532D]">
                      <span>{group.label}</span>
                      <span className="text-agro-caption font-medium text-[#166534]">
                        Bientôt
                      </span>
                    </div>
                  </li>
                );
              }

              return (
                <li
                  key={group.id}
                  className="rounded-xl border border-[#DCE8DF] bg-white"
                >
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() =>
                      setExpandedId((current) =>
                        current === group.id ? null : group.id,
                      )
                    }
                    className={`flex min-h-10.5 w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 text-agro-meta font-semibold text-[#10261A] hover:bg-[#ECF7EE] ${FOCUS}`}
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-500 transition-transform ${
                        expanded ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {expanded ? (
                    <div className="space-y-2 border-t border-slate-100 px-3 py-2.5">
                      {group.sections.map((section) => (
                        <div key={section.id}>
                          <p className="text-agro-caption font-bold text-[#14532D]">
                            {section.title}
                          </p>
                          <ul className="mt-1 space-y-0.5 pl-2 text-agro-caption text-slate-600">
                            {section.items.map((label) => (
                              <li key={label}>{label}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </li>
              );
            })}

            <li className="flex min-h-10 items-center justify-between rounded-xl border border-[#DCE8DF] bg-white px-3 text-agro-meta font-medium text-slate-700">
              <span>Paramètres (Langue, Vocal, 2FA)</span>
              <span className="text-agro-caption text-slate-400">Bientôt</span>
            </li>
            <li className="flex min-h-10 items-center justify-between rounded-xl border border-[#DCE8DF] bg-white px-3 text-agro-meta font-medium text-slate-700">
              <span>Aide &amp; Support</span>
              <span className="text-agro-caption text-slate-400">Bientôt</span>
            </li>
          </ul>

          <div className="mt-3 rounded-xl border border-dashed border-amber-300 bg-amber-50/80 px-3 py-2 text-agro-caption text-amber-900">
            <span className="font-semibold">Facultatif :</span>{' '}
            {OPTIONAL_MODULES.map((m) => m.label).join(' · ')}
          </div>
        </div>
      </div>
    </PhoneFrame>
  );
}

function QuickAccessMobileFrame() {
  const [activeTab, setActiveTab] = useState('accueil');

  return (
    <PhoneFrame
      title="Accès rapide connecté"
      subtitle="Raccourcis tactiles et barre de navigation basse"
    >
      <div className="flex h-155 flex-col bg-[#F4F9F5]">
        <div className="flex h-14.5 shrink-0 items-center justify-between border-b border-[#DCE8DF] bg-white px-4">
          <img
            src={logoUrl}
            alt="AGRO"
            className="h-7 w-auto object-contain"
          />
          <div className="flex items-center gap-1.5 text-slate-600">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#EFF7F0] text-[#14532D]">
              <Bell className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#14532D] text-agro-caption font-bold text-white">
              M
            </span>
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3.5">
          <div className="rounded-2xl border border-[#CBE0CF] bg-white p-3.5">
            <div className="flex items-start gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F4E8] text-[#14532D]">
                <CloudSun className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-agro-caption font-semibold uppercase tracking-wide text-[#166534]">
                  Exemple de présentation
                </p>
                <p className="mt-0.5 text-agro-meta font-bold text-[#10261A]">
                  Emplacement d’alerte météo
                </p>
                <p className="mt-0.5 text-agro-caption leading-snug text-slate-600">
                  Affichera les prévisions et recommandations audio selon la
                  zone du membre.
                </p>
              </div>
            </div>
          </div>

          <div>
            <p className="mb-2 text-agro-caption font-semibold uppercase tracking-wide text-slate-500">
              Accès rapides
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {QUICK_TILES.map((tile) => {
                const Icon = tile.icon;
                return (
                  <div
                    key={tile.id}
                    className="rounded-2xl border border-[#DCE8DF] bg-white p-3"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ECF7EE] text-[#14532D]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <p className="mt-2.5 text-agro-meta font-bold leading-tight text-[#10261A]">
                      {tile.label}
                    </p>
                    <p className="mt-0.5 text-agro-caption text-slate-500">
                      {tile.subtitle}
                    </p>
                    <p className="mt-1.5 text-agro-caption font-medium text-slate-400">
                      Bientôt disponible
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-center text-agro-caption text-slate-500">
            Onglet actif sélectionné :{' '}
            <span className="font-semibold text-[#14532D]">
              {MOBILE_BOTTOM_TABS.find((t) => t.id === activeTab)?.label}
            </span>
          </p>
        </div>

        <nav
          aria-label="Barre d'accès rapide mobile (aperçu)"
          className="shrink-0 border-t border-[#DCE8DF] bg-white"
        >
          <ul className="grid grid-cols-5">
            {MOBILE_BOTTOM_TABS.map((tab) => {
              const Icon = MOBILE_TAB_ICONS[tab.id] ?? LayoutGrid;
              const isActive = activeTab === tab.id;
              return (
                <li key={tab.id}>
                  <button
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative flex min-h-14 w-full cursor-pointer flex-col items-center justify-center gap-0.5 text-agro-caption font-semibold transition-colors ${FOCUS} ${
                      isActive ? 'text-[#14532D]' : 'text-slate-500'
                    }`}
                  >
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3 top-0 h-[2.5px] rounded-b-full bg-agro-600"
                      />
                    ) : null}
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </PhoneFrame>
  );
}

export function NavigationPreviewPage() {
  const [view, setView] = useState('all');

  const showPublic = view === 'all' || view === 'public';
  const showAuth = view === 'all' || view === 'auth';
  const showMobile = view === 'all' || view === 'mobile';

  return (
    <div className="min-h-screen bg-[#F3EFE2] text-[#16261B]">
      {/* Barre de contexte de la revue d'équipe */}
      <div className="border-b border-[#C6D8C7] bg-agro-cream">
        <div className="mx-auto flex max-w-350 flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img
              src={logoUrl}
              alt="AGRO"
              className="h-9 w-auto object-contain"
            />
            <span
              aria-hidden="true"
              className="hidden h-5 w-px bg-[#DCE8DF] sm:block"
            />
            <p className="text-agro-ui font-semibold text-[#14532D]">
              Aperçu statique de la nouvelle navigation
            </p>
          </div>
          <Link
            to="/"
            className={`inline-flex h-10 items-center gap-1.5 rounded-full border border-[#CBE0CF] bg-[#F3F8F4] px-4 text-agro-meta font-semibold text-[#14532D] transition-colors hover:bg-[#E4F2E7] ${FOCUS}`}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Retour à l’accueil</span>
          </Link>
        </div>
      </div>

      <main className="mx-auto max-w-350 space-y-12 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        {/* Bandeau de présentation et filtres */}
        <section aria-labelledby="preview-heading" className="space-y-6">
          <div className="max-w-3xl space-y-2.5">
            <p className="text-agro-caption font-bold uppercase tracking-[0.14em] text-[#166534]">
              Proposition soumise à validation collective de l’équipe
            </p>
            <h1
              id="preview-heading"
              className="text-agro-section font-bold leading-tight tracking-tight text-[#0E2819]"
            >
              Nouvelle architecture de navigation AGRO
            </h1>
            <p className="text-agro-body leading-relaxed text-slate-700">
              Cette page présente de manière entièrement statique la navbar
              publique, la navbar connectée (regroupant les 13 rubriques
              obligatoires) et les déclinaisons mobiles tactiles. Aucune
              logique d’authentification dynamique, aucun contrôle par profil et
              aucun appel Backend ne sont intégrés à cette étape.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filtrer les sections de l'aperçu"
            className="flex flex-wrap gap-1.5 border-b border-[#DCE8DF] pb-4 sm:gap-2"
          >
            {VIEW_TABS.map((tab) => {
              const selected = view === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setView(tab.id)}
                  className={`inline-flex h-9 cursor-pointer items-center whitespace-nowrap rounded-full px-3 text-agro-meta font-semibold transition-colors sm:h-10 sm:px-4 sm:text-agro-ui ${FOCUS} ${
                    selected
                      ? 'bg-[#14532D] text-white'
                      : 'border border-[#CBE0CF] bg-white text-[#14532D] hover:bg-[#ECF7EE]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 1 : Navbar publique (Desktop) */}
        {showPublic ? (
          <section aria-labelledby="section-public" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2
                  id="section-public"
                  className="text-agro-heading font-bold text-[#0E2819]"
                >
                  1. Navbar publique (ordinateur)
                </h2>
                <p className="mt-1 text-agro-ui text-slate-600">
                  Accueil, Services, Communauté, Aide &amp; Support, Connexion
                  et Créer un compte — cliquez sur chaque menu pour inspecter
                  les sous-rubriques.
                </p>
              </div>
              <span className="text-agro-meta font-medium text-amber-800">
                À valider : accès public aux catalogues et au forum
              </span>
            </div>

            <div className="relative rounded-3xl border border-[#C6D8C7] bg-agro-sage p-4 sm:p-6 lg:min-h-132.5">
              <PublicNavbar embedded initialOpenMenu="services" />
            </div>
          </section>
        ) : null}

        {/* Section 2 : Navbar connectée (Desktop) */}
        {showAuth ? (
          <section aria-labelledby="section-auth" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2
                  id="section-auth"
                  className="text-agro-heading font-bold text-[#0E2819]"
                >
                  2. Navbar connectée (ordinateur)
                </h2>
                <p className="mt-1 text-agro-ui text-slate-600">
                  Les 13 rubriques fonctionnelles obligatoires regroupées en 5
                  entrées principales, complétées par Notifications, Messagerie,
                  Aide et menu Profil.
                </p>
              </div>
              <span className="text-agro-meta font-medium text-slate-500">
                Largeur complète affichée dès 1 280 px
              </span>
            </div>

            <div className="relative rounded-3xl border border-[#C6D8C7] bg-agro-sage p-4 sm:p-6 xl:min-h-130">
              <AuthenticatedNavbar embedded initialOpenPanel="activites" />
            </div>
          </section>
        ) : null}

        {/* Section 3 : Tableau récapitulatif des 13 rubriques et modules facultatifs */}
        {showAuth ? (
          <section aria-labelledby="section-arch" className="space-y-5">
            <div>
              <h2
                id="section-arch"
                className="text-agro-heading font-bold text-[#0E2819]"
              >
                3. Répartition des 13 rubriques obligatoires
              </h2>
              <p className="mt-1 text-agro-ui text-slate-600">
                Aucune rubrique obligatoire n’est supprimée lors du
                regroupement des menus. Les modules facultatifs restent
                explicitement séparés.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {ARCHITECTURE_COLUMNS.map((column) => (
                <article
                  key={column.id}
                  className="flex flex-col rounded-2xl border border-[#D8D1BD] bg-agro-cream p-5"
                >
                  <h3 className="border-b border-[#E6F1E8] pb-3 text-base font-bold text-[#14532D]">
                    {column.title}
                  </h3>
                  <div className="mt-4 space-y-4">
                    {column.groups.map((group) => (
                      <div key={group.title}>
                        <p className="text-agro-ui font-semibold text-[#10261A]">
                          {group.title}
                        </p>
                        <ul className="mt-1.5 space-y-1 text-agro-meta text-slate-600">
                          {group.items.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-agro-600"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50/80 px-5 py-4">
              <p className="text-agro-ui font-bold text-amber-950">
                Modules facultatifs et évolutifs (Document 1, section 3.2)
              </p>
              <div className="mt-2 flex flex-wrap gap-x-8 gap-y-1.5 text-agro-meta text-amber-900">
                {OPTIONAL_MODULES.map((mod) => (
                  <span key={mod.id}>
                    <span className="font-semibold">{mod.label}</span> —{' '}
                    {mod.note}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-agro-meta text-slate-600">
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-agro-600"
                />
                Obligatoire (Docs 1, 2, 3)
              </span>
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-amber-500"
                />
                Facultatif (Doc 1 §3.2)
              </span>
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-slate-400"
                />
                Bientôt disponible (sans route Backend)
              </span>
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-amber-700"
                />
                Accès public / privé à valider
              </span>
            </div>
          </section>
        ) : null}

        {/* Section 4 : Déclinaisons mobiles tactiles */}
        {showMobile ? (
          <section aria-labelledby="section-mobile" className="space-y-6">
            <div>
              <h2
                id="section-mobile"
                className="text-agro-heading font-bold text-[#0E2819]"
              >
                4. Navigation mobile tactile (3 vues interactives)
              </h2>
              <p className="mt-1 text-agro-ui text-slate-600">
                Testez les menus accordéon et la barre d’accès rapide basse.
                Les libellés restent alignés avec la version ordinateur.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <PublicMobileFrame />
              <ConnectedAccordionFrame />
              <QuickAccessMobileFrame />
            </div>
          </section>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
