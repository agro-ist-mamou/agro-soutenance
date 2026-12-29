import {
  AlertCircle,
  BarChart3,
  Briefcase,
  Building2,
  CalendarDays,
  Check,
  Compass,
  Edit3,
  FileText,
  Info,
  Layers,
  Leaf,
  Loader2,
  MapPin,
  Package,
  Plus,
  SlidersHorizontal,
  Target,
  Tractor,
  UserCheck,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { parseProfileApiError, profilesApi } from '../api/profilesApi.js';
import { ProfileForm } from '../components/ProfileForm.jsx';
import { ProfilesShell } from '../components/ProfilesShell.jsx';
import {
  getProfileImage,
  getProfileTypeMeta,
} from '../constants/profileTypes.js';
import { buildProfilePatchDraft } from '../utils/profileDiff.js';
import { validateUpdateProfileInput } from '../validations/profileValidation.js';

const DETAIL_FIELD_ICONS = {
  typeCultures: Layers,
  culturesPrincipales: Layers,
  tailleExploitation: BarChart3,
  pratiquesActuelles: Leaf,
  typeEquipementsRecherches: Tractor,
  typeEnginsPossedes: Tractor,
  typeSol: MapPin,
  zoneService: MapPin,
  zonesLivraison: MapPin,
  zonesIntervention: MapPin,
  conditionsLocation: FileText,
  conditionsLivraison: FileText,
  nombreMembres: Users,
  typeProduitsVendus: Package,
  typeProjets: Briefcase,
  objectifsPrincipaux: Target,
};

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

export function ProfileDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const refreshWarning =
    typeof location.state?.refreshWarning === 'string'
      ? location.state.refreshWarning
      : null;
  const {
    activeProfileId,
    hasMultipleProfiles,
    availableProfileTypes,
    selectActiveProfile,
    refreshUser,
    handleSessionError,
  } = useAuth();

  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchProfile() {
      setIsLoading(true);
      setLoadError(null);
      setSuccessMessage(null);
      setIsEditing(false);
      try {
        const response = await profilesApi.getProfileById(id);
        if (!active) return;
        setProfile(response.profil);
      } catch (error) {
        if (!active) return;
        if (handleSessionError(error)) {
          await navigate('/login', { replace: true });
          return;
        }
        const parsed = parseProfileApiError(error);
        setLoadError(parsed.message);
        if (parsed.shouldRefreshUser) {
          try {
            await refreshUser();
          } catch {
            // Déjà traité si session expirée
          }
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void fetchProfile();
    return () => {
      active = false;
    };
  }, [id, handleSessionError, navigate, refreshUser]);

  async function handleUpdateSubmit(formValues) {
    if (!profile) {
      return;
    }
    setFieldErrors({});
    setGlobalError(null);
    setSuccessMessage(null);

    const draft = buildProfilePatchDraft(profile.type, profile, formValues);
    if (Object.keys(draft).length === 0) {
      setIsEditing(false);
      setSuccessMessage('Aucune modification à enregistrer.');
      return;
    }

    const { payload, fieldErrors: validationErrors } =
      validateUpdateProfileInput(profile.type, draft);

    if (!payload || Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await profilesApi.updateProfile(profile.id, payload);
      setProfile(response.profil);
      await refreshUser();
      setIsEditing(false);
      setSuccessMessage('Les informations de votre profil ont été mises à jour.');
    } catch (error) {
      if (handleSessionError(error)) {
        await navigate('/login', { replace: true });
        return;
      }
      const parsed = parseProfileApiError(error);
      setFieldErrors(parsed.fieldErrors);
      if (parsed.statusCode !== 400) {
        setGlobalError(parsed.message);
      }
      if (parsed.shouldRefreshUser) {
        try {
          await refreshUser();
        } catch {
          // Déjà traité si session expirée
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function startEditing() {
    setFieldErrors({});
    setGlobalError(null);
    setSuccessMessage(null);
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const meta = getProfileTypeMeta(profile?.type);
  const isActiveWorkingProfile = Boolean(
    profile && profile.id === activeProfileId,
  );

  return (
    <ProfilesShell
      stepLabel={isEditing ? 'Modification' : 'Profil métier'}
      stepPercent={100}
      backTo="/compte"
      backLabel="Mon compte"
    >
      {isLoading ? (
        <div className="mx-auto flex max-w-xl flex-col items-center justify-center gap-3 rounded-[28px] border border-[#D4E4D1] bg-[#F7F8F1]/97 p-12 text-center shadow-[0_18px_46px_-22px_rgba(2,61,37,0.28)]">
          <Loader2
            className="h-8 w-8 animate-spin text-[#138A4B]"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-[#064B2E]">
            Chargement du profil...
          </p>
        </div>
      ) : loadError ? (
        <div className="mx-auto max-w-xl rounded-[28px] border border-red-200 bg-[#F7F8F1] p-8 text-center shadow-[0_18px_46px_-22px_rgba(2,61,37,0.24)]">
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-extrabold text-[#064B2E]">{loadError}</h1>
          <p className="mt-2 text-sm text-[#45534B]">
            Ce profil n&apos;existe pas ou ne vous appartient pas. Votre session
            reste active.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/compte"
              className="inline-flex h-10 items-center justify-center rounded-full bg-gradient-to-r from-[#064B2E] to-[#138A4B] px-5 text-sm font-bold text-white hover:from-[#023D25] hover:to-[#0F7640]"
            >
              Retour à mon compte
            </Link>
            {hasMultipleProfiles ? (
              <Link
                to="/profils/selection"
                className="inline-flex h-10 items-center justify-center rounded-full border border-[#C6D8C7] bg-white px-5 text-sm font-semibold text-[#064B2E] hover:bg-[#EFF7F1]"
              >
                Mes profils
              </Link>
            ) : null}
          </div>
        </div>
      ) : profile && meta ? (
        <div className="mx-auto max-w-4xl space-y-5">
          {refreshWarning ? (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900 shadow-sm"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{refreshWarning}</span>
            </div>
          ) : null}

          {successMessage ? (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-2xl border border-[#8CE63C]/50 bg-[#E7F6E3] px-4 py-3 text-sm font-semibold text-[#064B2E] shadow-sm"
            >
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#138A4B]" aria-hidden="true" />
              <span>{successMessage}</span>
            </div>
          ) : null}

          {!isEditing ? (
            <>
              {/* En-tête d'identification du profil métier (esprit maquette) */}
              <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
                  <div className="relative h-28 w-28 shrink-0 rounded-full bg-white p-1 shadow-[0_18px_36px_-14px_rgba(2,61,37,0.45)] ring-3 ring-[#75C943] sm:h-32 sm:w-32">
                    <img
                      src={getProfileImage(profile.type)}
                      alt={meta.label}
                      className={`h-full w-full rounded-full object-cover ${getProfileObjectPosition(
                        profile.type,
                      )}`}
                    />
                    {isActiveWorkingProfile ? (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#1FA22E] text-white shadow-md ring-2 ring-white"
                      >
                        <Check className="h-4 w-4" strokeWidth={3} />
                      </span>
                    ) : null}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#1FA22E] to-[#47C13C] px-3 py-1 text-[11.5px] font-bold text-white shadow-xs">
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                        <span>Statut : {profile.statut}</span>
                      </span>

                      {isActiveWorkingProfile ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/60 bg-[#F7F8F1]/95 px-3 py-1 text-[11.5px] font-bold text-[#064B2E] shadow-xs">
                          <UserCheck className="h-3 w-3 text-[#138A4B]" aria-hidden="true" />
                          <span>Profil de travail actif</span>
                        </span>
                      ) : null}
                    </div>

                    <h1 className="mt-2.5 text-[clamp(1.75rem,3.4vw,2.55rem)] font-extrabold leading-tight tracking-tight text-white drop-shadow-[0_2px_12px_rgba(2,61,37,0.65)]">
                      Espace {meta.label}
                    </h1>
                    <p className="mt-1 text-sm font-semibold text-white drop-shadow-[0_1px_8px_rgba(2,61,37,0.75)] sm:text-[15px]">
                      {meta.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={startEditing}
                  className="inline-flex h-11 shrink-0 self-start cursor-pointer items-center justify-center gap-2 rounded-full border border-white/70 bg-[#F7F8F1]/95 px-5 text-xs font-bold text-[#064B2E] shadow-[0_10px_24px_-12px_rgba(2,61,37,0.4)] backdrop-blur-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-white sm:self-center"
                >
                  <Edit3 className="h-3.5 w-3.5 text-[#138A4B]" aria-hidden="true" />
                  <span>Modifier mon profil</span>
                </button>
              </header>

              {/* Carte principale des informations de l'exploitation */}
              <section className="relative overflow-hidden rounded-[28px] border border-[#D4E4D1] bg-[#F7F8F1]/97 shadow-[0_22px_54px_-22px_rgba(2,61,37,0.3)] backdrop-blur-xs">
                <div className="p-6 sm:p-8">
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#DCF2D4] px-4 py-1.5 text-sm font-extrabold text-[#064B2E]">
                    <UserCheck className="h-4 w-4 text-[#138A4B]" aria-hidden="true" />
                    <span>Informations générales</span>
                  </div>

                  <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex items-start gap-3.5 rounded-2xl border border-[#DCE8DA] bg-[#FCFBF6] p-4 transition-colors hover:border-[#A7CE9F]">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#064B2E] to-[#138A4B] text-white shadow-[0_6px_14px_-6px_rgba(6,75,46,0.5)]">
                        <Building2 className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <dt className="text-xs font-semibold text-[#45534B]">
                          Organisation
                        </dt>
                        <dd
                          className={`mt-1 break-words text-[15px] leading-snug ${
                            profile.organisation
                              ? 'font-bold text-[#064B2E]'
                              : 'font-medium text-[#45534B]'
                          }`}
                        >
                          {profile.organisation
                            ? profile.organisation.nom
                            : 'Aucune organisation'}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5 rounded-2xl border border-[#DCE8DA] bg-[#FCFBF6] p-4 transition-colors hover:border-[#A7CE9F]">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#064B2E] to-[#138A4B] text-white shadow-[0_6px_14px_-6px_rgba(6,75,46,0.5)]">
                        <CalendarDays className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <dt className="text-xs font-semibold text-[#45534B]">
                          Date de création
                        </dt>
                        <dd className="mt-1 text-[15px] font-bold tabular-nums text-[#064B2E]">
                          {profile.dateCreation}
                        </dd>
                      </div>
                    </div>

                    {profile.organisation ? (
                      <>
                        <div className="flex items-start gap-3.5 rounded-2xl border border-[#DCE8DA] bg-[#FCFBF6] p-4 transition-colors hover:border-[#A7CE9F]">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#064B2E] to-[#138A4B] text-white shadow-[0_6px_14px_-6px_rgba(6,75,46,0.5)]">
                            <MapPin className="h-[18px] w-[18px]" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <dt className="text-xs font-semibold text-[#45534B]">
                              Localisation de l&apos;organisation
                            </dt>
                            <dd className="mt-1 break-words text-[15px] font-bold text-[#064B2E]">
                              {profile.organisation.localisation}
                            </dd>
                          </div>
                        </div>

                        <div className="flex items-start gap-3.5 rounded-2xl border border-[#DCE8DA] bg-[#FCFBF6] p-4 transition-colors hover:border-[#A7CE9F]">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#064B2E] to-[#138A4B] text-white shadow-[0_6px_14px_-6px_rgba(6,75,46,0.5)]">
                            <Compass className="h-[18px] w-[18px]" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <dt className="text-xs font-semibold text-[#45534B]">
                              Coordonnées GPS
                            </dt>
                            <dd
                              className={`mt-1 text-[15px] tabular-nums ${
                                profile.organisation.latitude !== null &&
                                profile.organisation.longitude !== null
                                  ? 'font-bold text-[#064B2E]'
                                  : 'font-medium italic text-[#6B7A6F]'
                              }`}
                            >
                              {profile.organisation.latitude !== null &&
                              profile.organisation.longitude !== null
                                ? `${profile.organisation.latitude}, ${profile.organisation.longitude}`
                                : 'Non renseignées'}
                            </dd>
                          </div>
                        </div>
                      </>
                    ) : null}

                    {meta.detailFields.map((field) => {
                      const value = profile.details?.[field.name];
                      const hasValue =
                        value !== null && value !== undefined && value !== '';
                      const Icon = DETAIL_FIELD_ICONS[field.name] ?? Leaf;
                      return (
                        <div
                          key={field.name}
                          className={`flex items-start gap-3.5 rounded-2xl border border-[#DCE8DA] bg-[#FCFBF6] p-4 transition-colors hover:border-[#A7CE9F] ${
                            field.kind === 'textarea' ? 'sm:col-span-2' : ''
                          }`}
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#064B2E] to-[#138A4B] text-white shadow-[0_6px_14px_-6px_rgba(6,75,46,0.5)]">
                            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <dt className="text-xs font-semibold text-[#45534B]">
                              {field.label}
                            </dt>
                            <dd
                              className={`mt-1 break-words text-[15px] leading-snug ${
                                hasValue
                                  ? 'font-bold text-[#064B2E]'
                                  : 'font-medium italic text-[#6B7A6F]'
                              }`}
                            >
                              {hasValue ? String(value) : 'Non renseigné (facultatif)'}
                            </dd>
                          </div>
                        </div>
                      );
                    })}
                  </dl>

                  {/* Message informatif */}
                  <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#BFE4C3] bg-[#E3F5E4] px-4 py-3.5 text-sm leading-relaxed text-[#064B2E]">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#138A4B] text-white">
                      <Info className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>
                      Le type de profil ne peut pas être modifié après sa création.
                      Vous pouvez mettre à jour vos informations à tout moment.
                    </span>
                  </div>

                  {/* Barre d'actions */}
                  <div className="mt-6 flex flex-col gap-3 border-t border-[#DCE8DA] pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {!isActiveWorkingProfile ? (
                        <button
                          type="button"
                          onClick={() => selectActiveProfile(profile.id)}
                          className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#138A4B]/40 bg-[#E7F4E4] px-4 text-xs font-bold text-[#064B2E] transition-colors hover:bg-[#D4EED0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Définir comme profil de travail</span>
                        </button>
                      ) : null}

                      {hasMultipleProfiles ? (
                        <Link
                          to="/profils/selection"
                          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-[#C6D8C7] bg-white px-4 text-xs font-semibold text-[#064B2E] transition-colors hover:bg-[#EFF7F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Changer de profil</span>
                        </Link>
                      ) : null}

                      {availableProfileTypes.length > 0 ? (
                        <Link
                          to="/profils/ajouter"
                          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-[#C6D8C7] bg-white px-5 text-xs font-bold text-[#064B2E] transition-colors hover:border-[#138A4B]/50 hover:bg-[#EFF7F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Ajouter un profil</span>
                        </Link>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={startEditing}
                      className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#064B2E] to-[#138A4B] px-6 text-xs font-bold text-white shadow-[0_12px_24px_-10px_rgba(6,75,46,0.62)] transition-all duration-150 hover:-translate-y-0.5 hover:from-[#023D25] hover:to-[#0F7640] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F8F1]"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-[#8CE63C]" aria-hidden="true" />
                      <span>Modifier ce profil</span>
                    </button>
                  </div>
                </div>

                {/* Vague décorative subtile au bas de la carte */}
                <svg
                  viewBox="0 0 1440 24"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none block h-3 w-full"
                >
                  <path d="M0 10 C320 26 680 0 1060 14 C1240 20 1360 8 1440 12 L1440 24 L0 24 Z" fill="#138A4B" fillOpacity="0.16" />
                  <path d="M980 24 C1170 6 1320 6 1440 14 L1440 24 Z" fill="#E6C84A" fillOpacity="0.45" />
                </svg>
              </section>
            </>
          ) : (
            /* Mode édition — inspiré du panneau droit de la maquette */
            <section className="relative overflow-hidden rounded-[28px] border border-[#D4E4D1] bg-[#F7F8F1]/97 p-6 shadow-[0_22px_54px_-22px_rgba(2,61,37,0.3)] backdrop-blur-xs sm:p-8">
              <div className="flex flex-col gap-4 border-b border-[#DCE8DA] pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1FA22E] to-[#47C13C] text-white shadow-[0_10px_22px_-10px_rgba(31,162,46,0.65)]">
                    <Edit3 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h1 className="text-xl font-extrabold tracking-tight text-[#064B2E] sm:text-2xl">
                      {isActiveWorkingProfile
                        ? 'Profil de travail actif'
                        : `Espace ${meta.label}`}
                    </h1>
                    <p className="mt-0.5 text-sm text-[#45534B]">
                      Modifiez vos informations pour mieux valoriser votre profil.
                    </p>
                  </div>
                </div>

                <img
                  src={getProfileImage(profile.type)}
                  alt={meta.label}
                  className={`h-20 w-28 shrink-0 rounded-2xl bg-[#E4EFE5] object-cover ring-2 ring-[#75C943]/60 sm:h-24 sm:w-32 ${getProfileObjectPosition(
                    profile.type,
                  )}`}
                />
              </div>

              <div className="mt-6">
                <ProfileForm
                  type={profile.type}
                  mode="edit"
                  embedded
                  initialProfile={profile}
                  fieldErrors={fieldErrors}
                  globalError={globalError}
                  isSubmitting={isSubmitting}
                  submitLabel="Enregistrer les modifications"
                  backLabel="Retour"
                  onBack={() => {
                    setIsEditing(false);
                    setFieldErrors({});
                    setGlobalError(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onSubmit={(formValues) => void handleUpdateSubmit(formValues)}
                />
              </div>

              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#BFE4C3] bg-[#E3F5E4] px-4 py-3 text-xs leading-relaxed text-[#064B2E]">
                <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#138A4B] text-white">
                  <Info className="h-3 w-3" aria-hidden="true" />
                </span>
                <span>
                  Le type de profil ne peut pas être modifié après sa création.
                  Vous pouvez mettre à jour vos informations à tout moment.
                </span>
              </div>
            </section>
          )}
        </div>
      ) : null}
    </ProfilesShell>
  );
}
