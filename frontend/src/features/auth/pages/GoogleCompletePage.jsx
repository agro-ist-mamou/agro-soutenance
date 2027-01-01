import {
  AlertCircle,
  ChevronDown,
  Compass,
  Globe,
  Loader2,
  Mail,
  MapPin,
  User,
  UserPlus,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { FieldLabel } from '@/components/forms/FieldLabel.jsx';
import { PhoneInput } from '@/components/forms/PhoneInput.jsx';
import { AuthLayout } from '@/layouts/AuthLayout.jsx';
import { ApiRequestError } from '@/services/api/apiClient.js';
import { authApi } from '../api/authApi.js';
import { useAuth } from '../hooks/useAuth.js';
import {
  mapServerFieldErrors,
  validateGoogleCompleteForm,
} from '../validations/authValidation.js';

export function GoogleCompletePage() {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const [isLoadingPending, setIsLoadingPending] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [pendingEmail, setPendingEmail] = useState('');
  const [form, setForm] = useState({
    prenom: '',
    nom: '',
    localisation: '',
    dialCode: '+224',
    telephone: '',
    latitude: '',
    longitude: '',
    codeLangue: 'fr',
  });
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadPending() {
      setIsLoadingPending(true);
      setLoadError(null);
      try {
        const data = await authApi.getGooglePending();
        if (!active) return;
        setPendingEmail(typeof data?.email === 'string' ? data.email : '');
        setForm((prev) => ({
          ...prev,
          prenom: typeof data?.prenom === 'string' ? data.prenom : '',
          nom: typeof data?.nom === 'string' ? data.nom : '',
        }));
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiRequestError && error.statusCode === 401) {
          await navigate('/login?google=erreur', { replace: true });
          return;
        }
        setLoadError(
          error instanceof ApiRequestError && error.statusCode !== 404
            ? error.message
            : "Impossible de récupérer votre session d'inscription Google pour le moment. Veuillez recommencer depuis la page de connexion.",
        );
      } finally {
        if (active) {
          setIsLoadingPending(false);
        }
      }
    }

    void loadPending();
    return () => {
      active = false;
    };
  }, [navigate]);

  function computeVisibleErrors(nextForm, nextTouched) {
    const { fieldErrors: allErrors } = validateGoogleCompleteForm(nextForm);
    const visible = {};
    for (const key of Object.keys(allErrors)) {
      if (nextTouched[key]) {
        visible[key] = allErrors[key];
      }
    }
    return visible;
  }

  function updateField(key, value) {
    const nextForm = { ...form, [key]: value };
    setForm(nextForm);
    setGlobalError(null);
    if (touched[key] || fieldErrors[key]) {
      setFieldErrors(computeVisibleErrors(nextForm, touched));
    }
  }

  function handleBlur(key) {
    const nextTouched = { ...touched, [key]: true };
    setTouched(nextTouched);
    setFieldErrors(computeVisibleErrors(form, nextTouched));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setGlobalError(null);

    const allTouched = {
      prenom: true,
      nom: true,
      localisation: true,
      telephone: true,
      latitude: true,
      longitude: true,
    };
    setTouched(allTouched);

    const { payload, fieldErrors: validationErrors } =
      validateGoogleCompleteForm(form);
    if (!payload || Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await authApi.completeGoogleSignup(payload);
      await refreshUser({ selectProfileId: null });
      await navigate('/profils/ajouter', { replace: true });
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.statusCode === 401) {
          await navigate('/login?google=erreur', { replace: true });
          return;
        }
        if (error.errors.length > 0) {
          setFieldErrors(mapServerFieldErrors(error.errors));
        }
        if (error.statusCode === 429) {
          setGlobalError(
            'Trop de tentatives récentes. Veuillez patienter avant de réessayer.',
          );
        } else if (
          (error.statusCode !== 400 && error.statusCode !== 409) ||
          error.errors.length === 0
        ) {
          setGlobalError(error.message);
        }
      } else {
        setGlobalError('Une erreur inattendue est survenue.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout variant="register">
      <div className="mb-3 text-center">
        <h1 className="text-[25px] sm:text-[30px] font-extrabold text-[#075B31] tracking-[-0.015em] leading-[1.12]">
          Finaliser votre compte
        </h1>
        <p className="mt-1 text-[14px] font-medium text-[#0B3219]">
          Complétez vos informations pour terminer votre inscription avec Google
        </p>
      </div>

      {isLoadingPending ? (
        <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#008A2A]" aria-hidden="true" />
          <p className="text-sm font-medium text-[#0B3219]">
            Chargement de vos informations Google...
          </p>
        </div>
      ) : loadError ? (
        <div className="mt-4 space-y-4">
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[13.5px] leading-relaxed text-amber-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>{loadError}</span>
          </div>
          <Link
            to="/login"
            className="flex h-11 w-full items-center justify-center rounded-[11px] bg-[#008A2A] px-5 text-[14.5px] font-bold text-white transition-colors hover:bg-[#007323]"
          >
            Retour à la connexion
          </Link>
        </div>
      ) : (
        <>
          {globalError ? (
            <div
              role="alert"
              className="mb-3 flex items-start gap-2 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2 text-[13px] text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{globalError}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
            {pendingEmail ? (
              <div>
                <FieldLabel htmlFor="google-email">
                  Adresse e-mail Google
                </FieldLabel>
                <div className="flex h-11 items-center rounded-[10px] border border-[#DCE5DF] bg-[#F4F8F5] px-3.5">
                  <Mail
                    className="mr-2.5 h-4.5 w-4.5 shrink-0 text-[#0B6B2C]"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <input
                    id="google-email"
                    type="email"
                    readOnly
                    value={pendingEmail}
                    className="w-full min-w-0 cursor-default bg-transparent text-[14.5px] font-medium text-[#355240] focus:outline-none"
                  />
                </div>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="google-prenom" required>
                  Prénom
                </FieldLabel>
                <div
                  className={`flex h-11 items-center rounded-[10px] border bg-white px-3.5 transition-colors focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
                    fieldErrors.prenom
                      ? 'border-red-500 focus-within:border-red-600'
                      : 'border-[#CFD8D2] hover:border-[#A8BFAF] focus-within:border-[#008A2A]'
                  }`}
                >
                  <User className="mr-2.5 h-4.5 w-4.5 shrink-0 text-[#0B6B2C]" strokeWidth={2} aria-hidden="true" />
                  <input
                    id="google-prenom"
                    name="prenom"
                    type="text"
                    required
                    maxLength={100}
                    value={form.prenom}
                    disabled={isSubmitting}
                    onChange={(event) => updateField('prenom', event.target.value)}
                    onBlur={() => handleBlur('prenom')}
                    placeholder="Prénom"
                    aria-invalid={Boolean(fieldErrors.prenom)}
                    className="w-full min-w-0 bg-transparent text-[14.5px] font-medium text-[#0B2D17] placeholder:text-[#6D7671] focus:outline-none"
                  />
                </div>
                {fieldErrors.prenom ? (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.prenom}
                  </p>
                ) : null}
              </div>

              <div>
                <FieldLabel htmlFor="google-nom" required>
                  Nom
                </FieldLabel>
                <div
                  className={`flex h-11 items-center rounded-[10px] border bg-white px-3.5 transition-colors focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
                    fieldErrors.nom
                      ? 'border-red-500 focus-within:border-red-600'
                      : 'border-[#CFD8D2] hover:border-[#A8BFAF] focus-within:border-[#008A2A]'
                  }`}
                >
                  <User className="mr-2.5 h-4.5 w-4.5 shrink-0 text-[#0B6B2C]" strokeWidth={2} aria-hidden="true" />
                  <input
                    id="google-nom"
                    name="nom"
                    type="text"
                    required
                    maxLength={100}
                    value={form.nom}
                    disabled={isSubmitting}
                    onChange={(event) => updateField('nom', event.target.value)}
                    onBlur={() => handleBlur('nom')}
                    placeholder="Nom"
                    aria-invalid={Boolean(fieldErrors.nom)}
                    className="w-full min-w-0 bg-transparent text-[14.5px] font-medium text-[#0B2D17] placeholder:text-[#6D7671] focus:outline-none"
                  />
                </div>
                {fieldErrors.nom ? (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.nom}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="google-localisation" required>
                Localisation
              </FieldLabel>
              <div
                className={`flex h-11 items-center rounded-[10px] border bg-white px-3.5 transition-colors focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
                  fieldErrors.localisation
                    ? 'border-red-500 focus-within:border-red-600'
                    : 'border-[#CFD8D2] hover:border-[#A8BFAF] focus-within:border-[#008A2A]'
                }`}
              >
                <MapPin className="mr-2.5 h-4.5 w-4.5 shrink-0 text-[#0B6B2C]" strokeWidth={2} aria-hidden="true" />
                <input
                  id="google-localisation"
                  name="localisation"
                  type="text"
                  required
                  maxLength={200}
                  value={form.localisation}
                  disabled={isSubmitting}
                  onChange={(event) => updateField('localisation', event.target.value)}
                  onBlur={() => handleBlur('localisation')}
                  placeholder="Ex. : Mamou, Guinée"
                  aria-invalid={Boolean(fieldErrors.localisation)}
                  className="w-full min-w-0 bg-transparent text-[14.5px] font-medium text-[#0B2D17] placeholder:text-[#6D7671] focus:outline-none"
                />
              </div>
              {fieldErrors.localisation ? (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                  {fieldErrors.localisation}
                </p>
              ) : null}
            </div>

            <div>
              <FieldLabel htmlFor="google-telephone" optional>
                Téléphone
              </FieldLabel>
              <PhoneInput
                id="google-telephone"
                dialCode={form.dialCode}
                phone={form.telephone}
                onDialCodeChange={(dialCode) => updateField('dialCode', dialCode)}
                onPhoneChange={(telephone) => updateField('telephone', telephone)}
                onBlur={() => handleBlur('telephone')}
                error={fieldErrors.telephone}
                placeholder="Numéro de téléphone"
                disabled={isSubmitting}
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="google-latitude" optional>
                  Latitude
                </FieldLabel>
                <div
                  className={`flex h-11 items-center rounded-[10px] border bg-white px-3.5 transition-colors focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
                    fieldErrors.latitude
                      ? 'border-red-500 focus-within:border-red-600'
                      : 'border-[#CFD8D2] hover:border-[#A8BFAF] focus-within:border-[#008A2A]'
                  }`}
                >
                  <Compass className="mr-2 h-4 w-4 shrink-0 text-[#0B6B2C]" aria-hidden="true" />
                  <input
                    id="google-latitude"
                    name="latitude"
                    type="text"
                    inputMode="decimal"
                    value={form.latitude}
                    disabled={isSubmitting}
                    onChange={(event) => updateField('latitude', event.target.value)}
                    onBlur={() => handleBlur('latitude')}
                    placeholder="Ex. : 10.37"
                    className="w-full min-w-0 bg-transparent text-[14px] tabular-nums text-[#0B2D17] placeholder:text-[#6D7671] focus:outline-none"
                  />
                </div>
                {fieldErrors.latitude ? (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.latitude}
                  </p>
                ) : null}
              </div>

              <div>
                <FieldLabel htmlFor="google-longitude" optional>
                  Longitude
                </FieldLabel>
                <div
                  className={`flex h-11 items-center rounded-[10px] border bg-white px-3.5 transition-colors focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
                    fieldErrors.longitude
                      ? 'border-red-500 focus-within:border-red-600'
                      : 'border-[#CFD8D2] hover:border-[#A8BFAF] focus-within:border-[#008A2A]'
                  }`}
                >
                  <Compass className="mr-2 h-4 w-4 shrink-0 text-[#0B6B2C]" aria-hidden="true" />
                  <input
                    id="google-longitude"
                    name="longitude"
                    type="text"
                    inputMode="decimal"
                    value={form.longitude}
                    disabled={isSubmitting}
                    onChange={(event) => updateField('longitude', event.target.value)}
                    onBlur={() => handleBlur('longitude')}
                    placeholder="Ex. : -12.09"
                    className="w-full min-w-0 bg-transparent text-[14px] tabular-nums text-[#0B2D17] placeholder:text-[#6D7671] focus:outline-none"
                  />
                </div>
                {fieldErrors.longitude ? (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.longitude}
                  </p>
                ) : null}
              </div>
            </div>
            <p className="text-[11.5px] text-slate-500">
              Les coordonnées GPS doivent être renseignées ensemble ou laissées vides.
            </p>

            <div>
              <FieldLabel htmlFor="google-langue" optional>
                Langue
              </FieldLabel>
              <div className="relative flex h-11 items-center rounded-[10px] border border-[#CFD8D2] bg-white px-3.5 transition-colors hover:border-[#A8BFAF] focus-within:border-[#008A2A] focus-within:ring-2 focus-within:ring-[#008A2A]/20">
                <Globe className="mr-2.5 h-4.5 w-4.5 shrink-0 text-[#0B6B2C]" strokeWidth={1.9} aria-hidden="true" />
                <select
                  id="google-langue"
                  name="codeLangue"
                  value={form.codeLangue}
                  disabled={isSubmitting}
                  onChange={(event) => updateField('codeLangue', event.target.value)}
                  className="w-full min-w-0 cursor-pointer appearance-none bg-transparent pr-6 text-[14.5px] font-medium text-[#4E5A53] focus:outline-none"
                >
                  <option value="fr">Français</option>
                </select>
                <ChevronDown className="pointer-events-none h-4 w-4 shrink-0 text-[#0B6B2C]" strokeWidth={2.2} aria-hidden="true" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[11px] bg-[#008A2A] px-5 text-[15.5px] font-bold text-white transition-colors hover:bg-[#007323] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] focus-visible:ring-offset-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4.75 w-4.75 animate-spin" aria-hidden="true" />
                  <span>Création du compte...</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-4.75 w-4.75" strokeWidth={2.2} aria-hidden="true" />
                  <span>Créer mon compte</span>
                </>
              )}
            </button>
          </form>

          <p className="mt-3 text-center text-[13.5px] font-semibold text-[#0B2D17]">
            <Link
              to="/login"
              className="rounded-sm font-bold text-[#008A2A] underline decoration-[1.5px] underline-offset-[3px] hover:text-[#075B31]"
            >
              Retour à la connexion
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
