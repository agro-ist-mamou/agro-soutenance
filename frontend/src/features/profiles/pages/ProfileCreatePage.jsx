import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  History,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { parseProfileApiError, profilesApi } from '../api/profilesApi.js';
import { ProfileChoiceShell } from '../components/ProfileChoiceShell.jsx';
import { ProfileForm } from '../components/ProfileForm.jsx';
import { ProfileTypeCard } from '../components/ProfileTypeCard.jsx';
import {
  getProfileImage,
  getProfileTypeMeta,
  isValidProfileType,
  PROFILE_TYPE_LIST,
} from '../constants/profileTypes.js';
import { validateCreateProfileInput } from '../validations/profileValidation.js';

const STEPS = [
  { number: 1, label: 'Choix du profil' },
  { number: 2, label: 'Informations' },
  { number: 3, label: 'Confirmation' },
];

function ProfileStepper({ currentStep }) {
  return (
    <nav
      aria-label="Étapes de création d'un profil métier"
      className="mx-auto mb-3 w-full max-w-[600px] sm:mb-4"
    >
      <ol className="flex items-start justify-between">
        {STEPS.map((item, idx) => {
          const isActive = item.number === currentStep;
          const isCompleted = item.number < currentStep;
          const nextLineGreen =
            idx === 0 ? currentStep >= 1 : currentStep > item.number;

          return (
            <li
              key={item.number}
              className="relative flex flex-1 flex-col items-center text-center"
              aria-current={isActive ? 'step' : undefined}
            >
              {/* Ligne de progression entre les cercles */}
              {idx < STEPS.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={`absolute left-[calc(50%+20px)] right-[calc(-50%+20px)] top-[17px] h-[3px] rounded-full transition-colors duration-200 ${
                    nextLineGreen ? 'bg-[#0B7D1A]' : 'bg-[#CBD5CE]'
                  }`}
                />
              ) : null}

              <span
                className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full text-[16px] font-extrabold transition-colors ${
                  isActive || isCompleted
                    ? 'bg-[#0B7D1A] text-white shadow-[0_3px_10px_rgba(11,125,26,0.3)]'
                    : 'border-2 border-[#CBD5CE] bg-white text-[#24362A]'
                }`}
              >
                {isCompleted ? (
                  <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
                ) : (
                  item.number
                )}
              </span>

              <span
                className={`mt-1.5 whitespace-nowrap text-[12.5px] sm:text-[14px] ${
                  isActive || isCompleted
                    ? 'font-bold text-[#0B7D1A]'
                    : 'font-semibold text-[#1D2D22]'
                }`}
              >
                {item.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function ProfileCreatePage() {
  const { profiles, refreshUser, handleSessionError, availableProfileTypes } =
    useAuth();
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
  const [createdProfile, setCreatedProfile] = useState(null);
  const [refreshWarning, setRefreshWarning] = useState(null);

  const allTypesOwned =
    step !== 3 && ownedTypeSet.size >= PROFILE_TYPE_LIST.length;
  const isSelectedTypeUnavailable = Boolean(
    selectedType && unavailableTypeSet.has(selectedType),
  );
  const selectedMeta = getProfileTypeMeta(selectedType);
  const createdMeta = getProfileTypeMeta(createdProfile?.type);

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

  function handleResetForAnother() {
    setCreatedProfile(null);
    setRefreshWarning(null);
    setSelectedType(null);
    setFieldErrors({});
    setGlobalError(null);
    setStep(1);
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
        setConflictedTypes((current) => {
          const next = new Set(current);
          next.add(selectedType);
          return next;
        });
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
    const created = createdResponse?.profil ?? null;
    const createdId = created?.id;
    let nextWarning = null;
    try {
      await refreshUser(createdId ? { selectProfileId: createdId } : undefined);
    } catch (refreshError) {
      if (handleSessionError(refreshError)) {
        await navigate('/login', { replace: true });
        return;
      }
      nextWarning =
        'Votre profil a bien été créé, mais la synchronisation de votre compte a échoué temporairement. Actualisez la page si nécessaire.';
    } finally {
      setIsSubmitting(false);
    }

    if (created) {
      setCreatedProfile(created);
      setRefreshWarning(nextWarning);
      setStep(3);
    } else {
      await navigate('/compte', { replace: true });
    }
  }

  if (allTypesOwned) {
    return (
      <ProfileChoiceShell>
        <div className="mx-auto max-w-2xl py-8 text-center">
          <h1 className="text-2xl font-extrabold text-[#064B1F] sm:text-3xl">
            Tous les profils métier sont déjà actifs
          </h1>
          <p className="mt-2.5 text-sm text-[#28382D] sm:text-base">
            Vous possédez déjà un profil actif pour chacun des cinq types
            prédéfinis d&apos;AGRO.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/profils/selection"
              className="inline-flex h-11 items-center justify-center rounded-full bg-[#0B7D1A] px-6 text-sm font-bold text-white transition-colors hover:bg-[#086314]"
            >
              Gérer mes profils existants
            </Link>
            <Link
              to="/"
              className="inline-flex h-11 items-center justify-center rounded-full border-[1.5px] border-[#0B7D1A] bg-white px-6 text-sm font-bold text-[#064B1F] transition-colors hover:bg-[#E7F4E7]"
            >
              Aller à l&apos;accueil
            </Link>
            <Link
              to="/compte"
              className="inline-flex h-11 items-center justify-center rounded-full border-[1.5px] border-[#0B7D1A] bg-white px-6 text-sm font-bold text-[#064B1F] transition-colors hover:bg-[#E7F4E7]"
            >
              Retour à mon compte
            </Link>
          </div>
        </div>
      </ProfileChoiceShell>
    );
  }

  return (
    <ProfileChoiceShell>
      <ProfileStepper currentStep={step} />

      {step === 1 ? (
        <div>
          {/* Titre et sous-titre centrés fidèles à la maquette */}
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-balance text-[26px] font-extrabold leading-[1.16] tracking-tight text-[#064B1F] sm:text-[32px] lg:text-[36px]">
              Quel profil correspond à votre activité ?
            </h1>
            <p className="mt-1.5 text-[14px] text-[#1E2F23] sm:text-[15.5px]">
              Choisissez un profil pour accéder à une expérience adaptée à vos besoins.
            </p>
            <span
              aria-hidden="true"
              className="mx-auto mt-2.5 block h-[3.5px] w-14 rounded-full bg-[#0B7D1A]"
            />
          </div>

          {/* Grille des 5 profils prédéfinis dans l'ordre exact de la maquette */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {PROFILE_TYPE_LIST.map((meta, idx) => {
              const isOwned = ownedTypeSet.has(meta.id);
              const isUnavailable = unavailableTypeSet.has(meta.id);
              const statusLabel = isOwned
                ? 'Profil déjà actif'
                : isUnavailable
                  ? 'Déjà enregistré'
                  : null;
              const isLast = idx === PROFILE_TYPE_LIST.length - 1;
              return (
                <div
                  key={meta.id}
                  className={
                    isLast
                      ? 'sm:col-span-2 sm:mx-auto sm:w-[calc(50%-0.5rem)] lg:col-span-1 lg:w-full'
                      : ''
                  }
                >
                  <ProfileTypeCard
                    meta={meta}
                    selected={selectedType === meta.id && !isUnavailable}
                    disabled={isUnavailable}
                    statusLabel={statusLabel}
                    actionLabel="Sélectionner"
                    onSelect={handleSelectType}
                  />
                </div>
              );
            })}
          </div>

          {/* Barre d'actions basse fidèle à la maquette */}
          <div className="mt-5 flex flex-col items-stretch gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
            <Link
              to="/compte"
              className="order-2 inline-flex h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border-[1.5px] border-[#0B7D1A] bg-white px-7 text-[15px] font-bold text-[#064B1F] transition-colors hover:bg-[#E7F4E7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7D1A] focus-visible:ring-offset-2 lg:order-1 lg:min-w-[168px]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              <span>Retour</span>
            </Link>

            <Link
              to="/"
              className="order-3 flex flex-1 flex-col items-center justify-center rounded-full bg-[#CFE9CA] px-5 py-2.5 text-center transition-colors hover:bg-[#C0E2B9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7D1A] focus-visible:ring-offset-2 lg:order-2 lg:mx-2 lg:max-w-[540px]"
            >
              <span className="inline-flex items-center gap-2 text-[15px] font-extrabold text-[#064B1F] sm:text-[16px]">
                <History className="h-[18px] w-[18px] shrink-0" strokeWidth={2.4} aria-hidden="true" />
                <span>Choisir mon profil plus tard</span>
                <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={2.6} aria-hidden="true" />
              </span>
              <span className="mt-0.5 text-[12px] font-medium text-[#18331F] sm:text-[12.5px]">
                Vous pourrez le faire à tout moment depuis votre espace personnel.
              </span>
            </Link>

            <button
              type="button"
              disabled={!selectedType || isSelectedTypeUnavailable}
              onClick={handleContinueToForm}
              className="order-1 inline-flex h-[48px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#0B7D1A] px-8 text-[15px] font-bold text-white shadow-[0_6px_18px_-4px_rgba(11,125,26,0.45)] transition-colors hover:bg-[#086314] disabled:cursor-not-allowed disabled:bg-[#8DA592] disabled:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7D1A] focus-visible:ring-offset-2 lg:order-3 lg:min-w-[178px]"
            >
              <span>Continuer</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : step === 2 ? (
        <div className="pt-1">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#064B1F] sm:text-3xl">
                Compléter votre profil {selectedMeta?.label}
              </h1>
              <p className="mt-1 text-sm text-[#28382D]">
                Renseignez les informations utiles pour finaliser la création de
                votre fiche métier.
              </p>
            </div>
            <button
              type="button"
              onClick={goBackToTypeSelection}
              className="self-start cursor-pointer text-xs font-bold text-[#0B7D1A] underline underline-offset-4 hover:text-[#064B1F] sm:self-auto"
            >
              Changer de type
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
            <aside className="self-start overflow-hidden rounded-2xl border border-[#DCE8DF] bg-white shadow-[0_8px_24px_-14px_rgba(4,61,22,0.2)]">
              <div className="aspect-[16/11] w-full overflow-hidden bg-[#DDECE0]">
                <img
                  src={getProfileImage(selectedType)}
                  alt={selectedMeta?.label ?? ''}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="p-5">
                <h2 className="text-lg font-extrabold text-[#064B1F]">
                  {selectedMeta?.label}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#28382D]">
                  {selectedMeta?.description}
                </p>

                <div className="mt-4 border-t border-[#E4EBE5] pt-3.5 text-xs text-[#2F4336]">
                  <span className="font-bold text-[#064B1F]">À savoir :</span>{' '}
                  {selectedMeta?.requiresOrganisation
                    ? "le nom et la localisation de l'organisation sont obligatoires. Les détails d'activité restent facultatifs."
                    : "aucune organisation n'est requise. Tous les détails d'activité restent facultatifs."}
                </div>

                <div className="mt-4 border-t border-[#E4EBE5] pt-3.5">
                  <p className="mb-2 text-[11.5px] font-semibold text-[#4B6352]">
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
                            ? 'border-[#0B7D1A] bg-[#0B7D1A] text-white'
                            : 'border-[#C6D8C7] bg-[#F2F7F2] text-[#064B1F] hover:bg-[#DFEEE0]'
                        }`}
                      >
                        {meta.label}
                      </button>
                    ))}
                  </div>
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
      ) : (
        <div className="mx-auto max-w-2xl py-4 text-center sm:py-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#0B7D1A] text-white shadow-[0_8px_22px_rgba(11,125,26,0.32)]">
            <Check className="h-8 w-8" strokeWidth={2.8} aria-hidden="true" />
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#064B1F] sm:text-3xl">
            Votre profil {createdMeta?.label ?? createdProfile?.type} est créé
          </h1>
          <p className="mt-2 text-sm text-[#28382D] sm:text-base">
            Cette fiche est désormais enregistrée sur votre compte AGRO et peut
            être sélectionnée comme profil actif à tout moment.
          </p>

          {refreshWarning ? (
            <div
              role="status"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm font-medium text-amber-900"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{refreshWarning}</span>
            </div>
          ) : null}

          {createdProfile ? (
            <div className="mx-auto mt-6 flex max-w-md items-center gap-4 rounded-2xl border border-[#DCE8DF] bg-white p-4 text-left shadow-sm">
              <img
                src={getProfileImage(createdProfile.type)}
                alt={createdMeta?.label ?? createdProfile.type}
                referrerPolicy="no-referrer"
                className="h-28 w-36 shrink-0 rounded-xl bg-[#DDECE0] object-cover object-[50%_20%] sm:h-32 sm:w-44"
              />
              <div className="min-w-0 flex-1">
                <p className="text-base font-extrabold text-[#064B1F]">
                  {createdMeta?.label ?? createdProfile.type}
                </p>
                <p className="mt-0.5 text-xs text-[#2F4336]">
                  {createdProfile.organisation?.nom
                    ? `Organisation : ${createdProfile.organisation.nom}`
                    : 'Sans organisation'}
                </p>
                <p className="mt-1 text-xs font-medium text-[#0B7D1A]">
                  Statut : {createdProfile.statut ?? 'ACTIF'}
                </p>
              </div>
            </div>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {createdProfile?.id ? (
              <Link
                to={`/profils/${createdProfile.id}`}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#0B7D1A] px-6 text-sm font-bold text-white transition-colors hover:bg-[#086314]"
              >
                <span>Voir mon profil</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : null}
            <Link
              to="/compte"
              className="inline-flex h-11 items-center justify-center rounded-full border-[1.5px] border-[#0B7D1A] bg-white px-6 text-sm font-bold text-[#064B1F] transition-colors hover:bg-[#E7F4E7]"
            >
              Aller à mon compte
            </Link>
            {availableProfileTypes.length > 0 ? (
              <button
                type="button"
                onClick={handleResetForAnother}
                className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full px-5 text-sm font-semibold text-[#064B1F] underline underline-offset-4 hover:text-[#0B7D1A]"
              >
                Ajouter un autre profil
              </button>
            ) : null}
          </div>
        </div>
      )}
    </ProfileChoiceShell>
  );
}
