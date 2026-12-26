import { ChevronRight, Info, Sprout } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { parseProfileApiError, profilesApi } from '../api/profilesApi.js';
import { ProfileForm } from '../components/ProfileForm.jsx';
import { ProfilesShell } from '../components/ProfilesShell.jsx';
import { ProfileTypeCard } from '../components/ProfileTypeCard.jsx';
import {
  getProfileImage,
  getProfileTypeMeta,
  isValidProfileType,
  PROFILE_TYPE_LIST,
} from '../constants/profileTypes.js';
import { validateCreateProfileInput } from '../validations/profileValidation.js';

export function ProfileCreatePage() {
  const { profiles, refreshUser, handleSessionError } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [conflictedTypes, setConflictedTypes] = useState(() => new Set());

  const ownedTypeSet = useMemo(
    () => new Set(profiles.map((profile) => profile.type)),
    [profiles],
  );

  const unavailableTypeSet = useMemo(() => {
    const merged = new Set(ownedTypeSet);
    for (const typeId of conflictedTypes) {
      merged.add(typeId);
    }
    return merged;
  }, [ownedTypeSet, conflictedTypes]);

  const initialQueryType = searchParams.get('type');
  const validInitialType =
    isValidProfileType(initialQueryType) &&
    !unavailableTypeSet.has(initialQueryType)
      ? initialQueryType
      : null;

  const [selectedType, setSelectedType] = useState(validInitialType);
  const [step, setStep] = useState(validInitialType ? 2 : 1);
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const allTypesOwned = ownedTypeSet.size >= PROFILE_TYPE_LIST.length;
  const isSelectedTypeUnavailable = Boolean(
    selectedType && unavailableTypeSet.has(selectedType),
  );
  const selectedMeta = getProfileTypeMeta(selectedType);

  function goBackToTypeSelection() {
    setStep(1);
    setFieldErrors({});
    setGlobalError(null);
    if (selectedType && unavailableTypeSet.has(selectedType)) {
      setSelectedType(null);
    }
  }

  function handleSelectType(typeId) {
    if (unavailableTypeSet.has(typeId)) {
      return;
    }
    setSelectedType(typeId);
    setFieldErrors({});
    setGlobalError(null);
  }

  function handleContinueToForm() {
    if (!selectedType || unavailableTypeSet.has(selectedType)) {
      return;
    }
    setFieldErrors({});
    setGlobalError(null);
    setStep(2);
  }

  async function handleSubmit(formValues) {
    if (!selectedType || unavailableTypeSet.has(selectedType)) {
      return;
    }
    setFieldErrors({});
    setGlobalError(null);

    const { payload, fieldErrors: validationErrors } =
      validateCreateProfileInput({
        type: selectedType,
        organisation: formValues.organisation,
        details: formValues.details,
      });

    if (!payload || Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    let createdResponse;

    // 1. Création effective du profil (POST /profils)
    try {
      createdResponse = await profilesApi.createProfile(payload);
    } catch (error) {
      if (handleSessionError(error)) {
        await navigate('/login', { replace: true });
        return;
      }
      const parsed = parseProfileApiError(error);
      setFieldErrors(parsed.fieldErrors);

      if (parsed.isConflict) {
        // Marque ce type comme indisponible pour bloquer toute re-soumission immédiate
        setConflictedTypes((current) => {
          const next = new Set(current);
          next.add(selectedType);
          return next;
        });
        // N'affiche pas un globalError redondant : fieldErrors.type porte déjà le message 409
        setGlobalError(null);
      } else if (parsed.statusCode !== 400) {
        setGlobalError(parsed.message);
      }

      if (parsed.shouldRefreshUser) {
        try {
          await refreshUser();
        } catch {
          // Session critique déjà traitée par handleSessionError
        }
      }
      setIsSubmitting(false);
      return;
    }

    // 2. Synchronisation du compte (GET /auth/me) isolée de la réussite du POST 201
    const createdId = createdResponse?.profil?.id;
    let refreshWarning = null;
    try {
      await refreshUser(createdId ? { selectProfileId: createdId } : undefined);
    } catch (refreshError) {
      if (handleSessionError(refreshError)) {
        await navigate('/login', { replace: true });
        return;
      }
      refreshWarning =
        'Votre profil a bien été créé, mais la synchronisation de votre compte a échoué temporairement. Actualisez la page si nécessaire.';
    } finally {
      setIsSubmitting(false);
    }

    if (createdId) {
      await navigate(`/profils/${createdId}`, {
        replace: true,
        state: refreshWarning ? { refreshWarning } : undefined,
      });
    } else {
      await navigate('/compte', { replace: true });
    }
  }

  if (allTypesOwned) {
    return (
      <ProfilesShell backTo="/compte" backLabel="Mon compte">
        <div className="mx-auto max-w-2xl rounded-2xl border border-[#DCE8DF] bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-extrabold text-[#0B4D26]">
            Tous les profils métier sont déjà actifs
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Vous possédez déjà un profil actif pour chacun des cinq types
            prédéfinis d&apos;AGRO.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/profils/selection"
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#0B4D26] px-5 text-sm font-bold text-white hover:bg-[#093E1E]"
            >
              Changer de profil
            </Link>
            <Link
              to="/compte"
              className="inline-flex h-10 items-center justify-center rounded-full border border-[#DCE8DF] bg-white px-5 text-sm font-semibold text-[#0B4D26] hover:bg-[#EFF7F1]"
            >
              Retour à mon compte
            </Link>
          </div>
        </div>
      </ProfilesShell>
    );
  }

  return (
    <ProfilesShell
      stepLabel={step === 1 ? 'Étape 1 sur 2' : 'Étape 2 sur 2'}
      stepPercent={step === 1 ? 50 : 100}
      backTo="/compte"
      backLabel="Mon compte"
    >
      {step === 1 ? (
        <div>
          <div className="mx-auto max-w-2xl text-center">
            <div className="mb-3 flex items-center justify-center gap-3">
              <span className="h-px w-12 bg-[#8BC19B]" aria-hidden="true" />
              <Sprout className="h-5 w-5 text-[#008A2A]" aria-hidden="true" />
              <span className="h-px w-12 bg-[#8BC19B]" aria-hidden="true" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#0B4D26] sm:text-4xl">
              {profiles.length === 0
                ? 'Bienvenue sur AGRO !'
                : 'Ajouter un profil métier'}
            </h1>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              {profiles.length === 0
                ? 'Choisissez un profil parmi les cinq catégories officielles pour compléter votre espace — cette étape reste facultative.'
                : 'Sélectionnez l’un des types prédéfinis que vous ne possédez pas encore.'}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {PROFILE_TYPE_LIST.map((meta) => {
              const isOwned = ownedTypeSet.has(meta.id);
              const isUnavailable = unavailableTypeSet.has(meta.id);
              const statusLabel = isOwned
                ? 'Profil actif'
                : isUnavailable
                  ? 'Déjà enregistré'
                  : null;
              return (
                <ProfileTypeCard
                  key={meta.id}
                  meta={meta}
                  selected={selectedType === meta.id && !isUnavailable}
                  disabled={isUnavailable}
                  statusLabel={statusLabel}
                  onSelect={handleSelectType}
                />
              );
            })}
          </div>

          {/* Bandeau d'action fidèle aux maquettes 01 / 02 */}
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#DCE8DF] bg-[#EAF5ED]/90 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-sm text-[#0D2E1B]">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-[#0B4D26]"
                aria-hidden="true"
              />
              <p>
                {selectedMeta ? (
                  <>
                    Profil choisi : <strong>{selectedMeta.label}</strong>.{' '}
                    {selectedMeta.requiresOrganisation
                      ? "Vous renseignerez les informations d'organisation à l'étape suivante."
                      : "Aucune organisation n'est requise : vous pourrez compléter les détails facultatifs."}
                  </>
                ) : (
                  'Vous pourrez compléter les informations de votre profil à l’étape suivante, ou revenir plus tard depuis votre compte.'
                )}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Link
                to="/compte"
                className="inline-flex h-11 items-center justify-center rounded-full border border-[#CBE0CF] bg-white px-5 text-sm font-semibold text-[#0B4D26] transition-colors hover:bg-[#EFF7F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A]"
              >
                Plus tard
              </Link>
              <button
                type="button"
                disabled={!selectedType || isSelectedTypeUnavailable}
                onClick={handleContinueToForm}
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0B4D26] px-6 text-sm font-bold text-white transition-colors hover:bg-[#093E1E] disabled:cursor-not-allowed disabled:bg-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] focus-visible:ring-offset-2"
              >
                <span>Continuer</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-slate-500">
            Cinq types prédéfinis par AGRO · Un profil maximum par type · Plusieurs
            profils possibles sur un même compte
          </p>
        </div>
      ) : (
        <div>
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#0B4D26] sm:text-3xl">
                Compléter votre profil {selectedMeta?.label}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Renseignez les informations utiles pour personnaliser votre espace
                AGRO.
              </p>
            </div>
            <button
              type="button"
              onClick={goBackToTypeSelection}
              className="self-start cursor-pointer text-xs font-bold text-[#0B4D26] underline underline-offset-4 hover:text-[#008A2A] sm:self-auto"
            >
              Changer de type
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_1fr]">
            {/* Carte récapitulative latérale fidèle à la maquette 03 */}
            <aside className="self-start rounded-2xl border border-[#DCE8DF] bg-white p-5 shadow-[0_8px_28px_-14px_rgba(11,77,38,0.18)]">
              <div className="overflow-hidden rounded-xl bg-[#F0F7F2]">
                <img
                  src={getProfileImage(selectedType)}
                  alt={selectedMeta?.label ?? ''}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <h2 className="mt-4 text-lg font-extrabold text-[#0B4D26]">
                {selectedMeta?.label}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {selectedMeta?.description}
              </p>

              <div className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <span className="font-bold text-[#0B4D26]">À savoir :</span>{' '}
                {selectedMeta?.requiresOrganisation
                  ? "le nom et la localisation de l'organisation sont obligatoires. Les détails d'activité restent facultatifs."
                  : "aucune organisation n'est requise. Tous les détails d'activité restent facultatifs."}
              </div>

              <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="mb-2 text-[11px] font-semibold text-slate-500">
                  Autres types disponibles :
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PROFILE_TYPE_LIST.filter(
                    (meta) => !unavailableTypeSet.has(meta.id),
                  ).map((meta) => (
                    <button
                      key={meta.id}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleSelectType(meta.id)}
                      className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                        selectedType === meta.id
                          ? 'border-[#0B4D26] bg-[#0B4D26] text-white'
                          : 'border-[#DCE8DF] bg-[#F5F9F6] text-[#0B4D26] hover:bg-[#E6F4E8]'
                      }`}
                    >
                      {meta.label}
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            <ProfileForm
              key={selectedType}
              type={selectedType}
              mode="create"
              fieldErrors={fieldErrors}
              globalError={globalError}
              isSubmitting={isSubmitting}
              submitDisabled={isSelectedTypeUnavailable}
              submitLabel={
                isSelectedTypeUnavailable
                  ? 'Type déjà enregistré'
                  : 'Créer le profil'
              }
              backLabel="Étape précédente"
              onBack={goBackToTypeSelection}
              onSwitchType={goBackToTypeSelection}
              onSubmit={(formValues) => void handleSubmit(formValues)}
            />
          </div>
        </div>
      )}
    </ProfilesShell>
  );
}
