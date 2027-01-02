import {
  AlertCircle,
  Briefcase,
  CalendarDays,
  Check,
  ChevronRight,
  Compass,
  EyeOff,
  Globe,
  Hash,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Tractor,
  UserCheck,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import fieldReferenceBg from '@/assets/images/field-reference-bg.jpg';
import { Footer } from '@/components/navigation/Footer.jsx';
import { UnifiedNavbar } from '@/components/navigation/UnifiedNavbar.jsx';
import { getProfileImage, getProfileTypeMeta } from '@/features/profiles';
import { ApiRequestError } from '@/services/api/apiClient.js';
import { useAuth } from '../hooks/useAuth.js';

function getInitials(prenom, nom) {
  const first = typeof prenom === 'string' && prenom.trim() ? prenom.trim()[0] : '';
  const last = typeof nom === 'string' && nom.trim() ? nom.trim()[0] : '';
  return `${first}${last}`.toUpperCase() || 'A';
}

function getProfileObjectPosition(type) {
  switch (type) {
    case 'AGRICULTEUR':
      return 'object-[50%_18%]';
    case 'COOPERATIVE':
      return 'object-[50%_28%]';
    case 'FOURNISSEUR':
      return 'object-[50%_22%]';
    case 'PROPRIETAIRE':
      return 'object-[50%_20%]';
    case 'ONG':
      return 'object-[50%_20%]';
    default:
      return 'object-center';
  }
}

export function AccountPage() {
  const {
    user,
    language,
    logout,
    profiles,
    activeProfileId,
    isSimpleUser,
    hasMultipleProfiles,
    availableProfileTypes,
    selectActiveProfile,
    clearWorkingProfile,
  } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const googleLinkStatus = searchParams.get('google');
  const googleLinkBanner =
    googleLinkStatus === 'lie'
      ? {
          tone: 'success',
          message: 'Votre compte Google a bien été lié à votre compte AGRO.',
        }
      : googleLinkStatus === 'deja-lie'
        ? {
            tone: 'warning',
            message: 'Ce compte Google est déjà lié à un autre compte AGRO.',
          }
        : googleLinkStatus === 'erreur'
          ? {
              tone: 'warning',
              message:
                "La liaison avec Google n'a pas pu aboutir. Veuillez réessayer plus tard.",
            }
          : null;
  const [logoutError, setLogoutError] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (!user) {
    return null;
  }

  async function handleLogout() {
    setLogoutError(null);
    setIsLoggingOut(true);
    try {
      await logout();
      await navigate('/login', { replace: true });
    } catch (error) {
      if (error instanceof ApiRequestError) {
        setLogoutError(error.message);
      } else {
        setLogoutError('Impossible de vous déconnecter pour le moment.');
      }
    } finally {
      setIsLoggingOut(false);
    }
  }

  const hasCoordinates = user.latitude !== null && user.longitude !== null;
  const initials = getInitials(user.prenom, user.nom);

  const accountItems = [
    {
      id: 'email',
      label: 'Adresse e-mail',
      value: user.email ?? 'Non renseignée',
      isEmpty: !user.email,
      icon: Mail,
    },
    {
      id: 'telephone',
      label: 'Téléphone',
      value: user.telephone ?? 'Non renseigné',
      isEmpty: !user.telephone,
      tabular: true,
      icon: Phone,
    },
    {
      id: 'localisation',
      label: 'Localisation',
      value: user.localisation || 'Non renseignée',
      isEmpty: !user.localisation,
      icon: MapPin,
    },
    {
      id: 'role',
      label: 'Rôle du compte',
      value: user.role,
      isEmpty: false,
      icon: ShieldCheck,
    },
    {
      id: 'langue',
      label: "Langue de l'interface",
      value: `${language === 'fr' ? 'Français (fr)' : language}${
        user.codeLangue && user.codeLangue !== 'fr'
          ? ` — secours appliqué pour « ${user.codeLangue} »`
          : ''
      }`,
      isEmpty: false,
      icon: Globe,
    },
    {
      id: 'gps',
      label: 'Coordonnées GPS',
      value: hasCoordinates
        ? `${user.latitude}, ${user.longitude}`
        : 'Non renseignées',
      isEmpty: !hasCoordinates,
      tabular: true,
      icon: Compass,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F3EFE2] pb-[calc(76px+env(safe-area-inset-bottom))] text-[#16261B] xl:pb-0">
      <UnifiedNavbar />

      <div className="relative flex-1 overflow-x-clip pt-22 sm:pt-24">
        {/* Paysage agricole lumineux en fond supérieur, fondu dans le beige naturel */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-105 sm:h-115"
        >
          <img
            src={fieldReferenceBg}
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(2,61,37,0.70) 0%, rgba(6,75,46,0.48) 42%, rgba(243,239,226,0.86) 84%, rgba(243,239,226,1) 100%)',
            }}
          />
        </div>

        <main className="relative z-10 mx-auto w-full max-w-6xl space-y-6 px-4 pb-16 pt-6 sm:px-6 sm:pb-20 sm:pt-8 lg:px-8">
          {/* Barre d'actions discrète en haut */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#F7F8F1]/92 px-4 py-1.5 text-xs font-bold text-[#064B2E] shadow-sm backdrop-blur-sm">
              <UserCheck className="h-3.5 w-3.5 text-[#138A4B]" aria-hidden="true" />
              <span>Informations du compte</span>
            </span>

            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-white/55 bg-[#F7F8F1]/95 px-4 text-xs font-bold text-[#064B2E] shadow-sm backdrop-blur-sm transition-colors hover:bg-white hover:text-[#023D25] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C84A]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#138A4B]" aria-hidden="true" />
              <span>{isLoggingOut ? 'Déconnexion...' : 'Déconnexion'}</span>
            </button>
          </div>

          {googleLinkBanner ? (
            <div
              role={googleLinkBanner.tone === 'success' ? 'status' : 'alert'}
              className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-sm ${
                googleLinkBanner.tone === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-[#14532D]'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              {googleLinkBanner.tone === 'success' ? (
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#138A4B]" aria-hidden="true" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              )}
              <span>{googleLinkBanner.message}</span>
            </div>
          ) : null}

          {logoutError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 shadow-sm"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{logoutError}</span>
            </div>
          ) : null}

          {/* Carte principale : Informations personnelles */}
          <section className="relative overflow-hidden rounded-[28px] border border-[#D4E4D1] bg-[#F7F8F1]/97 shadow-[0_20px_50px_-24px_rgba(2,61,37,0.28)] backdrop-blur-xs">
            {/* En-tête identité du compte */}
            <div className="relative flex flex-col gap-5 border-b border-[#DCE8DA] bg-linear-to-r from-[#EBF5E8] via-[#F4F8F0] to-[#F7F8F1] px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-7">
              <div className="flex items-center gap-4 sm:gap-5">
                <div
                  aria-hidden="true"
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#064B2E] to-[#138A4B] text-xl font-bold text-[#F7F8F1] shadow-[0_10px_24px_-10px_rgba(6,75,46,0.65)] ring-4 ring-white sm:h-18 sm:w-18 sm:text-2xl"
                >
                  {initials}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-linear-to-r from-[#1FA22E] to-[#47C13C] px-2.5 py-0.5 text-agro-caption font-bold text-white shadow-xs">
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                      <span>Compte actif</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#C6D8C7] bg-white/90 px-2.5 py-0.5 text-agro-caption font-semibold tabular-nums text-[#064B2E]">
                      <Hash className="h-3 w-3 text-[#138A4B]" aria-hidden="true" />
                      <span>ID #{user.id}</span>
                    </span>
                  </div>

                  <h1 className="mt-1.5 truncate text-agro-page font-bold tracking-tight text-[#064B2E]">
                    {user.prenom} {user.nom}
                  </h1>
                  <p className="mt-0.5 text-xs font-medium text-[#45534B] sm:text-sm">
                    Identifiant utilisateur{' '}
                    <span className="font-bold tabular-nums text-[#064B2E]">
                      #{user.id}
                    </span>
                  </p>
                </div>
              </div>

              <div className="inline-flex self-start items-center gap-2.5 rounded-2xl border border-[#C6D8C7] bg-white/90 px-4 py-2.5 text-xs shadow-xs sm:self-center">
                <CalendarDays
                  className="h-4 w-4 shrink-0 text-[#138A4B]"
                  aria-hidden="true"
                />
                <div>
                  <span className="block font-medium text-[#45534B]">
                    Date d&apos;inscription
                  </span>
                  <span className="block font-bold tabular-nums text-[#064B2E]">
                    {user.dateInscription}
                  </span>
                </div>
              </div>
            </div>

            {/* Grille structurée des coordonnées du compte */}
            <div className="px-6 py-6 sm:px-8 sm:py-7">
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {accountItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.id}
                      className="flex items-start gap-3.5 rounded-2xl border border-[#DCE8DA] bg-[#FCFBF6] p-4 transition-colors hover:border-[#A7CE9F]"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#064B2E] to-[#138A4B] text-white shadow-[0_6px_16px_-8px_rgba(6,75,46,0.5)]">
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <dt className="text-xs font-semibold text-[#45534B]">
                          {item.label}
                        </dt>
                        <dd
                          className={`mt-1 wrap-break-word text-agro-body leading-snug ${
                            item.isEmpty
                              ? 'font-medium italic text-[#6B7A6F]'
                              : 'font-bold text-[#064B2E]'
                          } ${item.tabular ? 'tabular-nums' : ''}`}
                        >
                          {item.value}
                        </dd>
                      </div>
                    </div>
                  );
                })}
              </dl>
            </div>

            {/* Accent organique discret en bas de carte */}
            <svg
              viewBox="0 0 1440 24"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none block h-3 w-full"
            >
              <path d="M0 12 C280 26 560 0 920 12 C1180 20 1320 6 1440 10 L1440 24 L0 24 Z" fill="#138A4B" fillOpacity="0.16" />
              <path d="M980 24 C1160 8 1310 6 1440 14 L1440 24 Z" fill="#E6C84A" fillOpacity="0.45" />
            </svg>
          </section>

          {/* Section Mes profils métier */}
          <section className="relative overflow-hidden rounded-[28px] border border-[#D4E4D1] bg-[#F7F8F1]/97 p-6 shadow-[0_20px_50px_-24px_rgba(2,61,37,0.28)] backdrop-blur-xs sm:p-8">
            <div className="flex flex-col gap-5 border-b border-[#DCE8DA] pb-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#DCF2D4] px-3.5 py-1 text-xs font-bold text-[#064B2E]">
                  <Briefcase className="h-3.5 w-3.5 text-[#138A4B]" aria-hidden="true" />
                  <span>Mes profils métier</span>
                </span>
                <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#064B2E]">
                  Gérer vos espaces d&apos;activité
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#45534B]">
                  {isSimpleUser
                    ? 'Vous naviguez actuellement en tant qu’utilisateur simple. L’ajout d’un profil métier est facultatif et vous conservez l’accès à votre compte et aux contenus accessibles.'
                    : hasMultipleProfiles
                      ? activeProfileId
                        ? 'Vous possédez plusieurs profils actifs. Vous pouvez changer de profil de travail à tout moment sans créer de nouvelle fiche.'
                        : 'Vous possédez plusieurs profils actifs. Vous pouvez en choisir un dès maintenant ou continuer à consulter votre compte général.'
                      : 'Votre unique profil actif est sélectionné automatiquement comme profil de travail.'}
                </p>
              </div>

              <div className="flex flex-wrap shrink-0 items-center gap-2.5">
                {activeProfileId !== null ? (
                  <button
                    type="button"
                    onClick={clearWorkingProfile}
                    className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#C6D8C7] bg-white px-4 text-xs font-semibold text-[#064B2E] transition-colors hover:border-[#138A4B]/50 hover:bg-[#EFF7F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
                  >
                    <EyeOff className="h-3.5 w-3.5 text-[#45534B]" aria-hidden="true" />
                    <span>Naviguer sans profil actif</span>
                  </button>
                ) : null}

                {profiles.length > 0 ? (
                  <Link
                    to="/profils/selection"
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#064B2E]/30 bg-[#E7F4E4] px-4 text-xs font-bold text-[#064B2E] transition-colors hover:bg-[#D4EED0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {hasMultipleProfiles
                        ? 'Changer de profil'
                        : 'Gérer le profil actif'}
                    </span>
                  </Link>
                ) : null}

                {availableProfileTypes.length > 0 ? (
                  <Link
                    to="/profils/ajouter"
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-linear-to-r from-[#064B2E] to-[#138A4B] px-5 text-xs font-bold text-white shadow-[0_10px_22px_-10px_rgba(6,75,46,0.65)] transition-all duration-150 hover:-translate-y-0.5 hover:from-[#023D25] hover:to-[#0F7640] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F8F1]"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#8CE63C]" aria-hidden="true" />
                    <span>
                      {isSimpleUser
                        ? 'Choisir un profil métier'
                        : 'Ajouter un profil'}
                    </span>
                  </Link>
                ) : null}
              </div>
            </div>

            {profiles.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {profiles.map((profile) => {
                  const meta = getProfileTypeMeta(profile.type);
                  const isActive = profile.id === activeProfileId;
                  return (
                    <article
                      key={profile.id}
                      className={`group flex flex-col gap-4 rounded-[22px] border p-4 transition-all duration-200 sm:flex-row sm:items-center ${
                        isActive
                          ? 'border-2 border-[#138A4B] bg-linear-to-br from-[#EDF8EA] to-[#F7F8F1] shadow-[0_14px_30px_-18px_rgba(19,138,75,0.45)]'
                          : 'border-[#D4E4D1] bg-[#FCFBF6] hover:border-[#8BC982] hover:shadow-[0_12px_26px_-18px_rgba(2,61,37,0.28)]'
                      }`}
                    >
                      <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-2xl bg-agro-sage ring-2 ring-white sm:h-33 sm:w-41">
                        <img
                          src={getProfileImage(profile.type)}
                          alt={meta?.label ?? profile.type}
                          className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${getProfileObjectPosition(
                            profile.type,
                          )}`}
                        />
                        {isActive ? (
                          <span
                            aria-hidden="true"
                            className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#1FA22E] text-white shadow-sm ring-2 ring-white"
                          >
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          </span>
                        ) : null}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-[#064B2E]">
                            {meta?.label ?? profile.type}
                          </h3>
                          {isActive ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#1FA22E] px-2.5 py-0.5 text-agro-caption font-bold text-white">
                              <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                              Actif
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-[#E6EDE5] px-2.5 py-0.5 text-agro-caption font-semibold text-[#45534B]">
                              Inactif
                            </span>
                          )}
                        </div>

                        <p className="mt-1 truncate text-xs font-medium text-[#45534B]">
                          {profile.nomOrganisation ?? 'Sans organisation'}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2.5 text-xs">
                          {!isActive && hasMultipleProfiles ? (
                            <button
                              type="button"
                              onClick={() => selectActiveProfile(profile.id)}
                              className="inline-flex h-8 cursor-pointer items-center rounded-full bg-[#E7F4E4] px-3.5 font-bold text-[#064B2E] transition-colors hover:bg-[#138A4B] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
                            >
                              Utiliser
                            </button>
                          ) : null}

                          <Link
                            to={`/profils/${profile.id}`}
                            className="inline-flex h-8 items-center gap-1 rounded-full border border-[#C6D8C7] bg-white px-3.5 font-semibold text-[#064B2E] transition-colors hover:border-[#138A4B] hover:bg-[#EFF7F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
                          >
                            <span>Consulter / modifier</span>
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#B7D0B5] bg-[#EFF6EC]/70 px-6 py-10 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DCF2D4] text-[#064B2E]">
                  <Briefcase className="h-6 w-6" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-bold text-[#064B2E]">
                  Aucun profil métier associé pour le moment
                </p>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-[#45534B]">
                  Vous pouvez continuer à naviguer librement ou créer un profil
                  métier (Agriculteur, Coopérative, Fournisseur, Propriétaire ou
                  ONG) lorsque vous serez prêt.
                </p>
              </div>
            )}
          </section>

          {/* Accès rapide Lot 4 : Engins agricoles */}
          <section className="rounded-[28px] border border-[#D4E4D1] bg-[#F7F8F1]/97 p-6 shadow-[0_20px_50px_-24px_rgba(2,61,37,0.28)] sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#064B2E] to-[#138A4B] text-white shadow-xs">
                  <Tractor className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-[#064B2E]">
                    Engins agricoles
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#45534B]">
                    Parcourez le catalogue de location, gérez vos engins, leurs disponibilités et leurs photos.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/engins"
                  className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#064B2E]/30 bg-[#E7F4E4] px-4 text-xs font-bold text-[#064B2E] transition-colors hover:bg-[#D4EED0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
                >
                  <span>Catalogue d&apos;engins</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>

                <Link
                  to="/engins/mes"
                  className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full border border-[#C6D8C7] bg-white px-4 text-xs font-semibold text-[#064B2E] transition-colors hover:bg-[#EFF7F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
                >
                  Mes engins
                </Link>

                {profiles.some((p) => p.type === 'PROPRIETAIRE') ? (
                  <Link
                    to="/engins/nouveau"
                    className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-linear-to-r from-[#064B2E] to-[#138A4B] px-5 text-xs font-bold text-white shadow-xs transition-colors hover:from-[#023D25] hover:to-[#0F7640] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#8CE63C]" aria-hidden="true" />
                    <span>Publier un engin</span>
                  </Link>
                ) : null}
              </div>
            </div>
          </section>
        </main>

        {/* Transition douce vers la vague supérieure du pied de page (#E4EFE5) */}
        <div
          aria-hidden="true"
          className="pointer-events-none h-10 w-full bg-linear-to-b from-[#F3EFE2] to-[#E4EFE5]"
        />
      </div>

      <Footer />
    </div>
  );
}
