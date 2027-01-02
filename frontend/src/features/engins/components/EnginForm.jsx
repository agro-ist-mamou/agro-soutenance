import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Info,
  Lightbulb,
  Loader2,
  Save,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { FieldLabel } from '@/components/forms/FieldLabel.jsx';
import {
  ENGIN_LIMITS,
  ENGIN_STATUT,
  ENGIN_TYPES,
  OWNER_EDITABLE_STATUTS,
  formatPriceGnf,
  getCurrentYear,
  getEnginStatutMeta,
  getEnginTypeLabel,
} from '../constants/enginConstants.js';
import {
  buildEnginFormValues,
  buildEnginPatchDraft,
  validateEnginCreateForm,
  validateEnginUpdateForm,
} from '../validations/enginValidation.js';

const WIZARD_STEPS = [
  { id: 1, title: 'Informations', fields: ['typeEngin', 'modele', 'anneeFabrication', 'description'] },
  { id: 2, title: 'Localisation', fields: ['localisation', 'rayonInterventionKm'] },
  { id: 3, title: 'Prix & GPS', fields: ['prixJournalier', 'latitude', 'longitude'] },
  { id: 4, title: 'Statut & Récap', fields: ['statut'] },
];

const STEP_TIPS = {
  1: [
    'Choisissez la catégorie exacte pour faciliter le filtrage dans le catalogue.',
    'Indiquez le modèle précis (ex. Massey Ferguson 240) si connu.',
    'Décrivez l’état général et les accessoires disponibles dans la description.',
  ],
  2: [
    'Mentionnez la ville ou préfecture et le quartier (ex. Mamou — Petel).',
    'Le rayon d’intervention aide les agriculteurs à estimer votre zone couverte.',
  ],
  3: [
    'Indiquez un tarif journalier réaliste en GNF (0 ou plus, 2 décimales max).',
    'Les coordonnées GPS restent privées : elles servent uniquement au tri par proximité.',
  ],
  4: [
    'Vérifiez attentivement vos informations avant la publication.',
    'Dès la création, la page des photos et des disponibilités s’ouvrira automatiquement.',
  ],
};

function findFirstErrorStep(errors) {
  const keys = Object.keys(errors || {});
  if (keys.length === 0) return 1;
  for (const step of WIZARD_STEPS) {
    if (step.fields.some((field) => keys.includes(field))) {
      return step.id;
    }
  }
  return 1;
}

export function EnginForm({
  mode = 'create',
  initialEngin = null,
  fieldErrors: serverFieldErrors = {},
  globalError = null,
  isSubmitting = false,
  submitLabel,
  cancelLabel = 'Annuler',
  onCancel,
  onSubmit,
}) {
  const isEdit = mode === 'edit';
  const currentYear = getCurrentYear();
  const isRented = initialEngin?.statut === ENGIN_STATUT.EN_LOCATION;

  const [values, setValues] = useState(() => buildEnginFormValues(initialEngin));
  const [localErrors, setLocalErrors] = useState({});
  const [currentStep, setCurrentStep] = useState(1);

  const mergedErrors = {
    ...localErrors,
    ...serverFieldErrors,
  };

  function handleChange(name, value) {
    setValues((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (localErrors[name]) {
      setLocalErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function validateStep(stepId) {
    const stepConfig = WIZARD_STEPS.find((s) => s.id === stepId);
    if (!stepConfig) return true;
    const { fieldErrors } = validateEnginCreateForm(values, { currentYear });
    const stepErrors = {};
    for (const field of stepConfig.fields) {
      if (fieldErrors[field]) {
        stepErrors[field] = fieldErrors[field];
      }
    }
    if (Object.keys(stepErrors).length > 0) {
      setLocalErrors((prev) => ({ ...prev, ...stepErrors }));
      return false;
    }
    setLocalErrors((prev) => {
      const next = { ...prev };
      for (const field of stepConfig.fields) {
        delete next[field];
      }
      return next;
    });
    return true;
  }

  function handleNextStep() {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(WIZARD_STEPS.length, prev + 1));
    }
  }

  function handlePrevStep() {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  }

  function handleStepJump(targetId) {
    if (targetId <= currentStep) {
      setCurrentStep(targetId);
      return;
    }
    for (let stepId = currentStep; stepId < targetId; stepId += 1) {
      if (!validateStep(stepId)) {
        setCurrentStep(stepId);
        return;
      }
    }
    setCurrentStep(targetId);
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    setLocalErrors({});

    if (isEdit) {
      const draft = buildEnginPatchDraft(initialEngin, values);
      if (Object.keys(draft).length === 0) {
        onSubmit?.({ payload: {}, isEmptyPatch: true });
        return;
      }
      const { payload, fieldErrors } = validateEnginUpdateForm(draft, {
        currentYear,
        currentStatut: initialEngin?.statut,
      });
      if (!payload || Object.keys(fieldErrors).length > 0) {
        setLocalErrors(fieldErrors);
        return;
      }
      onSubmit?.({ payload, isEmptyPatch: false });
      return;
    }

    const { payload, fieldErrors } = validateEnginCreateForm(values, {
      currentYear,
    });
    if (!payload || Object.keys(fieldErrors).length > 0) {
      setLocalErrors(fieldErrors);
      setCurrentStep(findFirstErrorStep(fieldErrors));
      return;
    }
    onSubmit?.({ payload, isEmptyPatch: false });
  }

  const baseInputClass =
    'mt-1.5 h-11 w-full rounded-xl border border-[#CED9CC] bg-[#FAFBF9] px-3.5 text-sm text-[#14231A] placeholder:text-[#7A8980] transition-colors focus:border-[#138A4B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#138A4B]/20 disabled:bg-[#ECEFED] disabled:text-[#5C6660]';
  const errorInputClass =
    'mt-1.5 h-11 w-full rounded-xl border border-red-400 bg-white px-3.5 text-sm text-[#14231A] focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-200';
  const getInputClass = (field) =>
    mergedErrors[field] ? errorInputClass : baseInputClass;

  const tipsList = isEdit
    ? [
        'Seuls les champs modifiés sont envoyés au serveur (PATCH minimal).',
        'Vider un champ facultatif l’efface définitivement de la fiche.',
        'Un engin EN_LOCATION conserve son statut système jusqu’à la fin de la location.',
      ]
    : STEP_TIPS[currentStep] ?? STEP_TIPS[1];

  const tipsTitle = isEdit ? 'Règles de modification' : 'Conseils';

  // Sections JSX reused in both Create Wizard and Edit Unified Form
  const renderStep1 = (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <FieldLabel htmlFor="engin-typeEngin" required>
            Type d’engin
          </FieldLabel>
          <select
            id="engin-typeEngin"
            name="typeEngin"
            value={values.typeEngin}
            onChange={(event) => handleChange('typeEngin', event.target.value)}
            aria-invalid={Boolean(mergedErrors.typeEngin)}
            className={getInputClass('typeEngin')}
          >
            <option value="">Sélectionner un type</option>
            {ENGIN_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          {mergedErrors.typeEngin ? (
            <p className="mt-1 text-xs font-medium text-red-700">
              {mergedErrors.typeEngin}
            </p>
          ) : null}
        </div>

        <div>
          <FieldLabel htmlFor="engin-modele" optional>
            Modèle
          </FieldLabel>
          <input
            id="engin-modele"
            name="modele"
            type="text"
            maxLength={ENGIN_LIMITS.MODELE_MAX}
            placeholder="Ex. John Deere 5075E"
            value={values.modele}
            onChange={(event) => handleChange('modele', event.target.value)}
            aria-invalid={Boolean(mergedErrors.modele)}
            className={getInputClass('modele')}
          />
          {mergedErrors.modele ? (
            <p className="mt-1 text-xs font-medium text-red-700">
              {mergedErrors.modele}
            </p>
          ) : null}
        </div>

        <div>
          <FieldLabel htmlFor="engin-anneeFabrication" optional>
            Année de fabrication
          </FieldLabel>
          <input
            id="engin-anneeFabrication"
            name="anneeFabrication"
            type="number"
            min={ENGIN_LIMITS.YEAR_MIN}
            max={currentYear}
            step="1"
            inputMode="numeric"
            placeholder={`Ex. ${Math.min(2021, currentYear)}`}
            value={values.anneeFabrication}
            onChange={(event) =>
              handleChange('anneeFabrication', event.target.value)
            }
            aria-invalid={Boolean(mergedErrors.anneeFabrication)}
            className={`${getInputClass('anneeFabrication')} tabular-nums`}
          />
          {mergedErrors.anneeFabrication ? (
            <p className="mt-1 text-xs font-medium text-red-700">
              {mergedErrors.anneeFabrication}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-2">
          <FieldLabel htmlFor="engin-description" optional>
            Description
          </FieldLabel>
          <span className="text-xs tabular-nums text-[#5B6B61]">
            {values.description.length} / {ENGIN_LIMITS.DESCRIPTION_MAX}
          </span>
        </div>
        <textarea
          id="engin-description"
          name="description"
          rows={4}
          maxLength={ENGIN_LIMITS.DESCRIPTION_MAX}
          placeholder="Décrivez votre engin en détail (état général, équipements fournis, conditions d’utilisation)..."
          value={values.description}
          onChange={(event) => handleChange('description', event.target.value)}
          aria-invalid={Boolean(mergedErrors.description)}
          className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed text-[#14231A] placeholder:text-[#7A8980] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
            mergedErrors.description
              ? 'border-red-400 bg-white focus:border-red-600 focus:ring-red-200'
              : 'border-[#CED9CC] bg-[#FAFBF9] focus:border-[#138A4B] focus:ring-[#138A4B]/20'
          }`}
        />
        {mergedErrors.description ? (
          <p className="mt-1 text-xs font-medium text-red-700">
            {mergedErrors.description}
          </p>
        ) : null}
      </div>
    </div>
  );

  const renderStep2 = (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="sm:col-span-2">
        <FieldLabel htmlFor="engin-localisation" required>
          Localisation
        </FieldLabel>
        <input
          id="engin-localisation"
          name="localisation"
          type="text"
          maxLength={ENGIN_LIMITS.LOCALISATION_MAX}
          placeholder="Ex. Mamou — Quartier Petel"
          value={values.localisation}
          onChange={(event) => handleChange('localisation', event.target.value)}
          aria-invalid={Boolean(mergedErrors.localisation)}
          className={getInputClass('localisation')}
        />
        {mergedErrors.localisation ? (
          <p className="mt-1 text-xs font-medium text-red-700">
            {mergedErrors.localisation}
          </p>
        ) : null}
      </div>

      <div>
        <FieldLabel htmlFor="engin-rayonInterventionKm" optional>
          Rayon d’intervention (km)
        </FieldLabel>
        <input
          id="engin-rayonInterventionKm"
          name="rayonInterventionKm"
          type="number"
          min="1"
          step="1"
          inputMode="numeric"
          placeholder="Ex. 50"
          value={values.rayonInterventionKm}
          onChange={(event) =>
            handleChange('rayonInterventionKm', event.target.value)
          }
          aria-invalid={Boolean(mergedErrors.rayonInterventionKm)}
          className={`${getInputClass('rayonInterventionKm')} tabular-nums`}
        />
        {mergedErrors.rayonInterventionKm ? (
          <p className="mt-1 text-xs font-medium text-red-700">
            {mergedErrors.rayonInterventionKm}
          </p>
        ) : null}
      </div>
    </div>
  );

  const renderStep3 = (
    <div className="space-y-5">
      <div>
        <FieldLabel htmlFor="engin-prixJournalier" required>
          Prix journalier (GNF)
        </FieldLabel>
        <input
          id="engin-prixJournalier"
          name="prixJournalier"
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          placeholder="Ex. 250000"
          value={values.prixJournalier}
          onChange={(event) =>
            handleChange('prixJournalier', event.target.value)
          }
          aria-invalid={Boolean(mergedErrors.prixJournalier)}
          className={`${getInputClass('prixJournalier')} tabular-nums`}
        />
        <p className="mt-1 text-xs text-[#5B6B61]">
          Montant en francs guinéens, 0 ou plus, 2 décimales maximum.
        </p>
        {mergedErrors.prixJournalier ? (
          <p className="mt-1 text-xs font-medium text-red-700">
            {mergedErrors.prixJournalier}
          </p>
        ) : null}
      </div>

      <div className="border-t border-[#E6ECE5] pt-4">
        <p className="text-sm font-bold text-[#0A2E1C]">
          Coordonnées GPS (privées au propriétaire)
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[#5B6B61]">
          La latitude et la longitude doivent être renseignées ensemble. Elles permettent d’apparaître dans les recherches par proximité sans être exposées aux autres utilisateurs.
        </p>

        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="engin-latitude" optional>
              Latitude
            </FieldLabel>
            <input
              id="engin-latitude"
              name="latitude"
              type="number"
              step="any"
              placeholder="Ex. 10.3755"
              value={values.latitude}
              onChange={(event) => handleChange('latitude', event.target.value)}
              aria-invalid={Boolean(mergedErrors.latitude)}
              className={`${getInputClass('latitude')} tabular-nums`}
            />
            {mergedErrors.latitude ? (
              <p className="mt-1 text-xs font-medium text-red-700">
                {mergedErrors.latitude}
              </p>
            ) : null}
          </div>

          <div>
            <FieldLabel htmlFor="engin-longitude" optional>
              Longitude
            </FieldLabel>
            <input
              id="engin-longitude"
              name="longitude"
              type="number"
              step="any"
              placeholder="Ex. -12.0915"
              value={values.longitude}
              onChange={(event) => handleChange('longitude', event.target.value)}
              aria-invalid={Boolean(mergedErrors.longitude)}
              className={`${getInputClass('longitude')} tabular-nums`}
            />
            {mergedErrors.longitude ? (
              <p className="mt-1 text-xs font-medium text-red-700">
                {mergedErrors.longitude}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );

  const renderStatusField = (
    <div className="space-y-3">
      {isRented ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#BAD4EA] bg-[#EBF3FA] px-4 py-3 text-sm text-[#154C79]">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Statut actuel : En location</p>
            <p className="mt-0.5 text-xs leading-relaxed">
              Ce statut est réservé au système. Vous ne pouvez pas le modifier tant que la location est en cours, mais vous pouvez mettre à jour les autres informations de la fiche.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {OWNER_EDITABLE_STATUTS.map((statutValue) => {
            const meta = getEnginStatutMeta(statutValue);
            const selected = values.statut === statutValue;
            const Icon =
              statutValue === ENGIN_STATUT.DISPONIBLE ? CheckCircle2 : Wrench;
            return (
              <label
                key={statutValue}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                  selected
                    ? 'border-[#117A34] bg-[#EEF7F0]'
                    : 'border-[#D4E0D2] bg-[#FAFBF9] hover:border-[#9EC49B]'
                }`}
              >
                <input
                  type="radio"
                  name="statut"
                  value={statutValue}
                  checked={selected}
                  onChange={() => handleChange('statut', statutValue)}
                  className="mt-1 h-4 w-4 accent-[#0B6B2E]"
                />
                <div className="min-w-0">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-[#0A2E1C]">
                    <Icon className="h-4 w-4 text-[#117A34]" aria-hidden="true" />
                    <span>{meta.label}</span>
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-[#54645A]">
                    {meta.description}
                  </span>
                </div>
              </label>
            );
          })}
        </div>
      )}

      {mergedErrors.statut ? (
        <p className="text-xs font-medium text-red-700">{mergedErrors.statut}</p>
      ) : null}
    </div>
  );

  const renderSummary = (
    <div className="mt-5 rounded-xl border border-[#DCE5DA] bg-[#F6FAF5] p-4">
      <h3 className="text-xs font-bold text-[#053822]">
        Récapitulatif de la fiche
      </h3>
      <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2.5 text-xs sm:grid-cols-2">
        <div>
          <dt className="text-[#5B6B61]">Type</dt>
          <dd className="font-semibold text-[#14231A]">
            {values.typeEngin ? getEnginTypeLabel(values.typeEngin) : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-[#5B6B61]">Modèle</dt>
          <dd className="font-semibold text-[#14231A]">
            {values.modele.trim() || 'Non précisé'}
          </dd>
        </div>
        <div>
          <dt className="text-[#5B6B61]">Prix journalier</dt>
          <dd className="font-bold tabular-nums text-[#0B6B2E]">
            {values.prixJournalier ? formatPriceGnf(values.prixJournalier) : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-[#5B6B61]">Localisation</dt>
          <dd className="font-semibold text-[#14231A]">
            {values.localisation.trim() || '—'}
          </dd>
        </div>
        <div>
          <dt className="text-[#5B6B61]">Année / Rayon</dt>
          <dd className="font-semibold tabular-nums text-[#14231A]">
            {values.anneeFabrication || '—'} ·{' '}
            {values.rayonInterventionKm ? `${values.rayonInterventionKm} km` : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-[#5B6B61]">Coordonnées GPS privées</dt>
          <dd className="font-semibold tabular-nums text-[#14231A]">
            {values.latitude && values.longitude
              ? `${values.latitude}, ${values.longitude}`
              : 'Non renseignées'}
          </dd>
        </div>
      </dl>

      <p className="mt-4 flex items-start gap-2 border-t border-[#DCE5DA] pt-3 text-xs text-[#3C5044]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#117A34]" aria-hidden="true" />
        <span>
          Après la publication, vous serez redirigé vers la fiche pour ajouter jusqu’à 5 photos et vos périodes de disponibilité (l’identifiant de l’engin est requis par l’API).
        </span>
      </p>
    </div>
  );

  return (
    <form onSubmit={handleFormSubmit} noValidate className="space-y-6">
      {/* Create Wizard Stepper */}
      {!isEdit ? (
        <nav aria-label="Étapes de publication" className="border-b border-[#EBF0EA] pb-5">
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {WIZARD_STEPS.map((step) => {
              const isActive = step.id === currentStep;
              const isCompleted = step.id < currentStep;
              const hasErr = step.fields.some((f) => Boolean(mergedErrors[f]));
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() => handleStepJump(step.id)}
                    aria-current={isActive ? 'step' : undefined}
                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] ${
                      isActive
                        ? 'border-[#117A34] bg-[#EEF7F0]'
                        : isCompleted
                          ? 'border-[#CFE0CD] bg-white hover:bg-[#F5F9F4]'
                          : 'border-[#E6ECE5] bg-[#FAFBF9] text-[#5B6B61] hover:bg-white'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                        hasErr
                          ? 'bg-red-100 text-red-700'
                          : isActive
                            ? 'bg-[#117A34] text-white'
                            : isCompleted
                              ? 'bg-[#053822] text-white'
                              : 'bg-[#E3EAE1] text-[#4C5C52]'
                      }`}
                    >
                      {isCompleted && !hasErr ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        step.id
                      )}
                    </span>
                    <span
                      className={`truncate text-xs font-semibold ${
                        isActive
                          ? 'text-[#053822]'
                          : isCompleted
                            ? 'text-[#14231A]'
                            : 'text-[#5B6B61]'
                      }`}
                    >
                      {step.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      ) : null}

      {globalError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{globalError}</span>
        </div>
      ) : null}

      {/* Form Content + Conseils Sidebar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {!isEdit ? (
            <>
              <div>
                <h2 className="text-base font-bold text-[#053822]">
                  {currentStep}. {WIZARD_STEPS[currentStep - 1].title}
                </h2>
                <p className="mt-0.5 text-xs text-[#5B6B61]">
                  {currentStep === 1 && 'Renseignez les informations principales de votre équipement agricole.'}
                  {currentStep === 2 && 'Précisez où l’engin est stationné et sa zone d’intervention.'}
                  {currentStep === 3 && 'Définissez le tarif journalier et, si souhaité, les coordonnées GPS privées.'}
                  {currentStep === 4 && 'Choisissez le statut opérationnel initial et vérifiez le récapitulatif.'}
                </p>
              </div>

              {currentStep === 1 ? renderStep1 : null}
              {currentStep === 2 ? renderStep2 : null}
              {currentStep === 3 ? renderStep3 : null}
              {currentStep === 4 ? (
                <>
                  {renderStatusField}
                  {renderSummary}
                </>
              ) : null}
            </>
          ) : (
            <>
              <fieldset className="space-y-4">
                <legend className="text-sm font-bold text-[#053822]">
                  Informations générales
                </legend>
                {renderStep1}
              </fieldset>

              <fieldset className="space-y-4 border-t border-[#EBF0EA] pt-5">
                <legend className="text-sm font-bold text-[#053822]">
                  Localisation & couverture
                </legend>
                {renderStep2}
              </fieldset>

              <fieldset className="space-y-4 border-t border-[#EBF0EA] pt-5">
                <legend className="text-sm font-bold text-[#053822]">
                  Tarif & coordonnées GPS privées
                </legend>
                {renderStep3}
              </fieldset>

              <fieldset className="space-y-3 border-t border-[#EBF0EA] pt-5">
                <legend className="text-sm font-bold text-[#053822]">
                  Statut opérationnel
                </legend>
                {renderStatusField}
              </fieldset>
            </>
          )}
        </div>

        {/* Right-hand Conseils Panel */}
        <aside className="lg:col-span-4">
          <div className="rounded-2xl border border-[#DCE8DA] bg-[#EDF7ED] p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#053822]">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D7EED8] text-[#117A34]">
                <Lightbulb className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>{tipsTitle}</span>
            </div>
            <ul className="mt-4 space-y-3">
              {tipsList.map((tip) => (
                <li
                  key={tip}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-[#25402F]"
                >
                  <Check
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#117A34]"
                    aria-hidden="true"
                  />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EBF0EA] pt-5">
        <div className="flex items-center gap-2.5">
          {!isEdit && currentStep > 1 ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handlePrevStep}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-[#CED9CC] bg-white px-4 text-xs font-semibold text-[#053822] transition-colors hover:bg-[#F1F6F0] disabled:opacity-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Précédent</span>
            </button>
          ) : onCancel ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onCancel}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-[#CED9CC] bg-white px-4 text-xs font-semibold text-[#053822] transition-colors hover:bg-[#F1F6F0] disabled:opacity-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{cancelLabel}</span>
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-2.5">
          {!isEdit && currentStep < WIZARD_STEPS.length ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl bg-[#053822] px-6 text-xs font-bold text-white transition-colors hover:bg-[#0B6B2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2"
            >
              <span>Suivant</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#117A34] px-6 text-xs font-bold text-white transition-colors hover:bg-[#0B5B28] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {submitLabel ??
                  (isEdit ? 'Enregistrer les modifications' : 'Publier l’engin')}
              </span>
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
