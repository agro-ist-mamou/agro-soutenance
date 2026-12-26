import { AlertCircle, Check, Edit3, Info, Loader2 } from 'lucide-react';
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
        <div className="mx-auto flex max-w-xl flex-col items-center justify-center gap-3 rounded-2xl border border-[#DCE8DF] bg-white p-12 text-center shadow-sm">
          <Loader2
            className="h-7 w-7 animate-spin text-[#0B4D26]"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-slate-600">
            Chargement du profil...
          </p>
        </div>
      ) : loadError ? (
        <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">{loadError}</h1>
          <p className="mt-2 text-sm text-slate-600">
            Ce profil n&apos;existe pas ou ne vous appartient pas. Votre session
            reste active.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/compte"
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#0B4D26] px-5 text-sm font-bold text-white hover:bg-[#093E1E]"
            >
              Retour à mon compte
            </Link>
            {hasMultipleProfiles ? (
              <Link
                to="/profils/selection"
                className="inline-flex h-10 items-center justify-center rounded-full border border-[#DCE8DF] bg-white px-5 text-sm font-semibold text-[#0B4D26] hover:bg-[#EFF7F1]"
              >
                Mes profils
              </Link>
            ) : null}
          </div>
        </div>
      ) : profile && meta ? (
        <div className="mx-auto max-w-3xl space-y-5">
          {refreshWarning ? (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900"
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
              className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-[#0B4D26]"
            >
              <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{successMessage}</span>
            </div>
          ) : null}

          <section className="rounded-2xl border border-[#DCE8DF] bg-white p-6 shadow-[0_10px_30px_-14px_rgba(11,77,38,0.22)] sm:p-8">
            <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
              <img
                src={getProfileImage(profile.type)}
                alt={meta.label}
                className="h-24 w-28 shrink-0 rounded-xl bg-[#F0F7F2] object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">
                    Statut : {profile.statut}
                  </span>
                  {isActiveWorkingProfile ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#0B4D26]">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      Profil de travail actif
                    </span>
                  ) : null}
                </div>
                <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0B4D26]">
                  Espace {meta.label}
                </h1>
                <p className="mt-1 text-sm text-slate-600">{meta.description}</p>
              </div>
            </div>

            {!isEditing ? (
              <>
                <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Organisation
                    </dt>
                    <dd className="mt-1 font-semibold text-[#0D2E1B]">
                      {profile.organisation
                        ? profile.organisation.nom
                        : 'Aucune organisation'}
                    </dd>
                  </div>

                  {profile.organisation ? (
                    <>
                      <div>
                        <dt className="text-xs font-medium text-slate-500">
                          Localisation de l&apos;organisation
                        </dt>
                        <dd className="mt-1 font-semibold text-[#0D2E1B]">
                          {profile.organisation.localisation}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-slate-500">
                          Coordonnées GPS
                        </dt>
                        <dd className="mt-1 font-semibold tabular-nums text-[#0D2E1B]">
                          {profile.organisation.latitude !== null &&
                          profile.organisation.longitude !== null
                            ? `${profile.organisation.latitude}, ${profile.organisation.longitude}`
                            : 'Non renseignées'}
                        </dd>
                      </div>
                    </>
                  ) : null}

                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Date de création
                    </dt>
                    <dd className="mt-1 font-semibold tabular-nums text-[#0D2E1B]">
                      {profile.dateCreation}
                    </dd>
                  </div>

                  {meta.detailFields.map((field) => {
                    const value = profile.details?.[field.name];
                    const hasValue =
                      value !== null && value !== undefined && value !== '';
                    return (
                      <div
                        key={field.name}
                        className={
                          field.kind === 'textarea' ? 'sm:col-span-2' : ''
                        }
                      >
                        <dt className="text-xs font-medium text-slate-500">
                          {field.label}
                        </dt>
                        <dd className="mt-1 font-semibold text-[#0D2E1B]">
                          {hasValue ? String(value) : 'Non renseigné (facultatif)'}
                        </dd>
                      </div>
                    );
                  })}
                </dl>

                <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-[#EFF7F1] px-4 py-3 text-xs text-[#0B4D26]">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Le type de profil ne peut pas être modifié après sa création.
                    Vous pouvez mettre à jour vos informations à tout moment.
                  </span>
                </div>

                <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    {!isActiveWorkingProfile ? (
                      <button
                        type="button"
                        onClick={() => selectActiveProfile(profile.id)}
                        className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-[#0B4D26] bg-white px-4 text-xs font-bold text-[#0B4D26] hover:bg-[#EFF7F1]"
                      >
                        Définir comme profil de travail
                      </button>
                    ) : null}
                    {hasMultipleProfiles ? (
                      <Link
                        to="/profils/selection"
                        className="inline-flex h-10 items-center justify-center rounded-full border border-[#DCE8DF] bg-white px-4 text-xs font-semibold text-[#0B4D26] hover:bg-[#EFF7F1]"
                      >
                        Changer de profil
                      </Link>
                    ) : null}
                    {availableProfileTypes.length > 0 ? (
                      <Link
                        to="/profils/ajouter"
                        className="inline-flex h-10 items-center justify-center rounded-full border border-[#DCE8DF] bg-white px-4 text-xs font-semibold text-[#0B4D26] hover:bg-[#EFF7F1]"
                      >
                        Ajouter un profil
                      </Link>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setFieldErrors({});
                      setGlobalError(null);
                      setSuccessMessage(null);
                      setIsEditing(true);
                    }}
                    className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0B4D26] px-5 text-xs font-bold text-white hover:bg-[#093E1E]"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Modifier ce profil</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="mt-6">
                <ProfileForm
                  type={profile.type}
                  mode="edit"
                  initialProfile={profile}
                  fieldErrors={fieldErrors}
                  globalError={globalError}
                  isSubmitting={isSubmitting}
                  submitLabel="Enregistrer les modifications"
                  backLabel="Annuler"
                  onBack={() => {
                    setIsEditing(false);
                    setFieldErrors({});
                    setGlobalError(null);
                  }}
                  onSubmit={(formValues) => void handleUpdateSubmit(formValues)}
                />
              </div>
            )}
          </section>
        </div>
      ) : null}
    </ProfilesShell>
  );
}
