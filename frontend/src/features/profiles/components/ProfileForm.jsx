import { AlertCircle, ChevronLeft, ChevronRight, Info, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { shouldShowProfileGlobalError } from '../api/profilesApi.js';
import { getProfileTypeMeta } from '../constants/profileTypes.js';
import { buildProfileFormValues } from '../utils/profileDiff.js';

const INPUT_BASE =
  'w-full rounded-xl border bg-[#FCFBF6] px-3.5 py-2.5 text-sm text-[#064B2E] placeholder:text-[#7A897E] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#138A4B]/20';

function inputBorderClass(hasError) {
  return hasError
    ? 'border-red-500 focus:border-red-600'
    : 'border-[#C9DAC8] hover:border-[#8BB689] focus:border-[#138A4B]';
}

export function ProfileForm({
  type,
  mode = 'create',
  initialProfile = null,
  fieldErrors = {},
  globalError = null,
  isSubmitting = false,
  submitDisabled = false,
  submitLabel = null,
  backLabel = 'Étape précédente',
  onBack = null,
  onSwitchType = null,
  embedded = false,
  onSubmit,
}) {
  const meta = getProfileTypeMeta(type);
  const [values, setValues] = useState(() =>
    buildProfileFormValues(type, initialProfile),
  );

  const showGlobalError = shouldShowProfileGlobalError({
    globalError,
    fieldErrors,
  });

  if (!meta) {
    return null;
  }

  function updateOrganisationField(field, value) {
    setValues((current) => ({
      ...current,
      organisation: {
        ...current.organisation,
        [field]: value,
      },
    }));
  }

  function updateDetailField(field, value) {
    setValues((current) => ({
      ...current,
      details: {
        ...current.details,
        [field]: value,
      },
    }));
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    onSubmit(values);
  }

  const effectiveSubmitLabel =
    submitLabel ??
    (mode === 'edit' ? 'Enregistrer les modifications' : 'Créer le profil');

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className={
        embedded
          ? ''
          : 'rounded-2xl border border-[#DCE8DA] bg-white/85 p-5 shadow-xs sm:p-6'
      }
    >
      {showGlobalError ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{globalError}</span>
        </div>
      ) : null}

      {fieldErrors.type ? (
        <div
          role="alert"
          className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{fieldErrors.type}</span>
          </div>
          {onSwitchType ? (
            <button
              type="button"
              onClick={onSwitchType}
              className="self-start shrink-0 cursor-pointer rounded-full border border-amber-400 bg-white px-3.5 py-1.5 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-100 sm:self-auto"
            >
              Choisir un autre type
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Section Organisation : uniquement pour COOPERATIVE, FOURNISSEUR, ONG */}
      {meta.requiresOrganisation ? (
        <section className="pb-6 border-b border-slate-100">
          <h2 className="text-base font-extrabold text-[#0B4D26]">
            Informations de l&apos;organisation
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Ces informations sont obligatoires pour un profil {meta.label}.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <label
                  htmlFor="profile-org-nom"
                  className="text-xs font-bold text-[#0D2E1B]"
                >
                  Nom de l&apos;organisation
                </label>
                <span className="text-[11px] font-semibold text-amber-700">
                  Obligatoire
                </span>
              </div>
              <input
                id="profile-org-nom"
                name="organisation.nom"
                type="text"
                maxLength={200}
                required
                disabled={isSubmitting}
                value={values.organisation?.nom ?? ''}
                onChange={(event) =>
                  updateOrganisationField('nom', event.target.value)
                }
                placeholder="Ex. : Coopérative Terre Solidaire"
                aria-invalid={Boolean(fieldErrors['organisation.nom'])}
                className={`${INPUT_BASE} ${inputBorderClass(
                  Boolean(fieldErrors['organisation.nom']),
                )}`}
              />
              {fieldErrors['organisation.nom'] ? (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                  {fieldErrors['organisation.nom']}
                </p>
              ) : null}
            </div>

            <div>
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <label
                  htmlFor="profile-org-localisation"
                  className="text-xs font-bold text-[#0D2E1B]"
                >
                  Localisation
                </label>
                <span className="text-[11px] font-semibold text-amber-700">
                  Obligatoire
                </span>
              </div>
              <input
                id="profile-org-localisation"
                name="organisation.localisation"
                type="text"
                maxLength={200}
                required
                disabled={isSubmitting}
                value={values.organisation?.localisation ?? ''}
                onChange={(event) =>
                  updateOrganisationField('localisation', event.target.value)
                }
                placeholder="Ex. : Mamou, Guinée"
                aria-invalid={Boolean(fieldErrors['organisation.localisation'])}
                className={`${INPUT_BASE} ${inputBorderClass(
                  Boolean(fieldErrors['organisation.localisation']),
                )}`}
              />
              {fieldErrors['organisation.localisation'] ? (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                  {fieldErrors['organisation.localisation']}
                </p>
              ) : null}
            </div>

            <div>
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <label
                  htmlFor="profile-org-latitude"
                  className="text-xs font-bold text-[#0D2E1B]"
                >
                  Latitude
                </label>
                <span className="text-[11px] font-medium text-slate-500">
                  Facultatif
                </span>
              </div>
              <input
                id="profile-org-latitude"
                name="organisation.latitude"
                type="text"
                inputMode="decimal"
                disabled={isSubmitting}
                value={values.organisation?.latitude ?? ''}
                onChange={(event) =>
                  updateOrganisationField('latitude', event.target.value)
                }
                placeholder="Ex. : 10.3755"
                aria-invalid={Boolean(fieldErrors['organisation.latitude'])}
                className={`${INPUT_BASE} tabular-nums ${inputBorderClass(
                  Boolean(fieldErrors['organisation.latitude']),
                )}`}
              />
              {fieldErrors['organisation.latitude'] ? (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                  {fieldErrors['organisation.latitude']}
                </p>
              ) : null}
            </div>

            <div>
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <label
                  htmlFor="profile-org-longitude"
                  className="text-xs font-bold text-[#0D2E1B]"
                >
                  Longitude
                </label>
                <span className="text-[11px] font-medium text-slate-500">
                  Facultatif
                </span>
              </div>
              <input
                id="profile-org-longitude"
                name="organisation.longitude"
                type="text"
                inputMode="decimal"
                disabled={isSubmitting}
                value={values.organisation?.longitude ?? ''}
                onChange={(event) =>
                  updateOrganisationField('longitude', event.target.value)
                }
                placeholder="Ex. : -12.0915"
                aria-invalid={Boolean(fieldErrors['organisation.longitude'])}
                className={`${INPUT_BASE} tabular-nums ${inputBorderClass(
                  Boolean(fieldErrors['organisation.longitude']),
                )}`}
              />
              {fieldErrors['organisation.longitude'] ? (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                  {fieldErrors['organisation.longitude']}
                </p>
              ) : null}
            </div>
          </div>

          <p className="mt-2.5 text-[11.5px] text-slate-500">
            Les coordonnées GPS doivent être renseignées ensemble ou laissées
            vides (précision validée côté serveur).
          </p>
        </section>
      ) : (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-[#BFE4C3] bg-[#E8F6E6] px-4 py-3 text-xs font-medium text-[#064B2E]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#138A4B]" aria-hidden="true" />
          <span>
            Aucune organisation n&apos;est requise pour le profil{' '}
            <strong>{meta.label}</strong>.
          </span>
        </div>
      )}

      {/* Section Détails de l'activité : tous facultatifs */}
      <section className={meta.requiresOrganisation ? 'pt-6' : ''}>
        <h2 className="text-base font-extrabold text-[#0B4D26]">
          Détails de votre activité
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Tous ces champs sont facultatifs et pourront être modifiés
          ultérieurement.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {meta.detailFields.map((field) => {
            const errorKey = `details.${field.name}`;
            const errorMessage = fieldErrors[errorKey];
            const fieldId = `profile-detail-${field.name}`;
            const isTextarea = field.kind === 'textarea';

            return (
              <div
                key={field.name}
                className={isTextarea ? 'sm:col-span-2' : ''}
              >
                <div className="mb-1.5 flex items-baseline justify-between gap-2">
                  <label
                    htmlFor={fieldId}
                    className="text-xs font-bold text-[#0D2E1B]"
                  >
                    {field.label}
                  </label>
                  <span className="text-[11px] font-medium text-slate-500">
                    Facultatif
                  </span>
                </div>

                {isTextarea ? (
                  <textarea
                    id={fieldId}
                    name={errorKey}
                    rows={3}
                    disabled={isSubmitting}
                    value={values.details[field.name] ?? ''}
                    onChange={(event) =>
                      updateDetailField(field.name, event.target.value)
                    }
                    aria-invalid={Boolean(errorMessage)}
                    className={`${INPUT_BASE} resize-y ${inputBorderClass(
                      Boolean(errorMessage),
                    )}`}
                  />
                ) : (
                  <input
                    id={fieldId}
                    name={errorKey}
                    type="text"
                    inputMode={
                      field.kind === 'integer'
                        ? 'numeric'
                        : field.kind === 'decimal'
                          ? 'decimal'
                          : 'text'
                    }
                    maxLength={field.maxLength}
                    disabled={isSubmitting}
                    value={values.details[field.name] ?? ''}
                    onChange={(event) =>
                      updateDetailField(field.name, event.target.value)
                    }
                    aria-invalid={Boolean(errorMessage)}
                    className={`${INPUT_BASE} ${
                      field.kind === 'integer' || field.kind === 'decimal'
                        ? 'tabular-nums'
                        : ''
                    } ${inputBorderClass(Boolean(errorMessage))}`}
                  />
                )}

                {errorMessage ? (
                  <p
                    role="alert"
                    className="mt-1 text-xs font-medium text-red-600"
                  >
                    {errorMessage}
                  </p>
                ) : field.kind === 'integer' ? (
                  <p className="mt-1 text-[11px] text-slate-500">
                    Nombre entier positif ou nul
                  </p>
                ) : field.kind === 'decimal' ? (
                  <p className="mt-1 text-[11px] text-slate-500">
                    Nombre positif, 2 décimales maximum
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      {/* Actions */}
      <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#DCE8DA] pt-5 sm:flex-row sm:items-center sm:justify-between">
        {onBack ? (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onBack}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#C6D8C7] bg-white px-5 text-sm font-semibold text-[#064B2E] transition-colors hover:bg-[#EFF7F1] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
        ) : (
          <span />
        )}

        <button
          type="submit"
          disabled={isSubmitting || submitDisabled}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#064B2E] to-[#138A4B] px-6 text-sm font-bold text-white shadow-[0_12px_24px_-10px_rgba(6,75,46,0.6)] transition-all duration-150 hover:-translate-y-0.5 hover:from-[#023D25] hover:to-[#0F7640] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Enregistrement...</span>
            </>
          ) : (
            <>
              <span>{effectiveSubmitLabel}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
