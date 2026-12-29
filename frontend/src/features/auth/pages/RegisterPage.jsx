import {
  AlertCircle,
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  Lock,
  Mail,
  MapPin,
  User,
  UserPlus,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { PhoneInput } from '@/components/forms/PhoneInput.jsx';
import { AuthLayout } from '@/layouts/AuthLayout.jsx';
import { ApiRequestError } from '@/services/api/apiClient.js';
import { SocialAuthBar } from '../components/SocialAuthBar.jsx';
import { useAuth } from '../hooks/useAuth.js';
import {
  mapServerFieldErrors,
  validateRegisterForm,
} from '../validations/authValidation.js';

export function RegisterPage() {
  const { register, authNotice, clearAuthNotice } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    dialCode: '+224',
    telephone: '',
    motDePasse: '',
    localisation: '',
    codeLangue: 'fr',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function computeVisibleErrors(nextForm, nextTouched) {
    const { fieldErrors: allErrors } = validateRegisterForm(nextForm);
    const visibleErrors = {};

    for (const key of Object.keys(allErrors)) {
      if (key === 'identifiant') {
        if (nextTouched.email && nextTouched.telephone) {
          visibleErrors[key] = allErrors[key];
        }
      } else if (nextTouched[key]) {
        visibleErrors[key] = allErrors[key];
      }
    }

    return visibleErrors;
  }

  function updateField(key, value) {
    const nextForm = { ...form, [key]: value };
    setForm(nextForm);
    setGlobalError(null);
    if (authNotice) {
      clearAuthNotice();
    }
    if (touched[key] || fieldErrors[key] || fieldErrors.identifiant) {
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
    if (authNotice) {
      clearAuthNotice();
    }

    const allTouched = {
      nom: true,
      prenom: true,
      email: true,
      telephone: true,
      motDePasse: true,
      localisation: true,
    };
    setTouched(allTouched);

    const { payload, fieldErrors: validationErrors } =
      validateRegisterForm(form);
    if (!payload || Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await register(payload);
      await navigate('/profils/ajouter', { replace: true });
    } catch (error) {
      if (error instanceof ApiRequestError) {
        const knownFields = new Set([
          'nom',
          'prenom',
          'email',
          'telephone',
          'identifiant',
          'motDePasse',
          'localisation',
          'codeLangue',
        ]);
        if (error.errors.length > 0) {
          setFieldErrors(mapServerFieldErrors(error.errors));
        }
        const hasUnknownFieldError = error.errors.some(
          (item) => !knownFields.has(item.champ),
        );
        if (
          (error.statusCode !== 400 && error.statusCode !== 409) ||
          error.errors.length === 0 ||
          hasUnknownFieldError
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

  const displayedBanner = globalError ?? authNotice;

  return (
    <AuthLayout variant="register">
      <div className="mb-3 text-center">
        <h1 className="text-[28px] sm:text-[34px] font-extrabold text-[#075B31] tracking-[-0.015em] leading-[1.1]">
          Rejoignez AGRO
        </h1>
        <p className="mt-1 text-[14px] sm:text-[15px] font-medium text-[#0B3219]">
          Créez votre compte pour accéder aux services agricoles
        </p>
      </div>

      {displayedBanner ? (
        <div
          role="alert"
          className="mb-3 flex items-start gap-2 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2 text-[13px] text-red-700"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{displayedBanner}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
        {/* Nom et Prénom */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div>
            <label htmlFor="register-nom" className="sr-only">
              Nom
            </label>
            <div
              className={`flex h-[44px] items-center rounded-[10px] border bg-white px-3.5 transition-colors focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
                fieldErrors.nom
                  ? 'border-red-500 focus-within:border-red-600'
                  : 'border-[#CFD8D2] hover:border-[#A8BFAF] focus-within:border-[#008A2A]'
              }`}
            >
              <User
                className="mr-2.5 h-[18px] w-[18px] shrink-0 text-[#0B6B2C]"
                strokeWidth={2}
                aria-hidden="true"
              />
              <input
                id="register-nom"
                name="nom"
                type="text"
                autoComplete="family-name"
                required
                maxLength={100}
                value={form.nom}
                disabled={isSubmitting}
                onChange={(event) => updateField('nom', event.target.value)}
                onBlur={() => handleBlur('nom')}
                placeholder="Nom"
                aria-invalid={Boolean(fieldErrors.nom)}
                aria-describedby={
                  fieldErrors.nom ? 'register-nom-error' : undefined
                }
                className="w-full min-w-0 bg-transparent text-[14.5px] font-medium text-[#0B2D17] placeholder:text-[#6D7671] focus:outline-none"
              />
            </div>
            {fieldErrors.nom ? (
              <p
                id="register-nom-error"
                role="alert"
                className="mt-1 text-xs font-medium text-red-600"
              >
                {fieldErrors.nom}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="register-prenom" className="sr-only">
              Prénom
            </label>
            <div
              className={`flex h-[44px] items-center rounded-[10px] border bg-white px-3.5 transition-colors focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
                fieldErrors.prenom
                  ? 'border-red-500 focus-within:border-red-600'
                  : 'border-[#CFD8D2] hover:border-[#A8BFAF] focus-within:border-[#008A2A]'
              }`}
            >
              <User
                className="mr-2.5 h-[18px] w-[18px] shrink-0 text-[#0B6B2C]"
                strokeWidth={2}
                aria-hidden="true"
              />
              <input
                id="register-prenom"
                name="prenom"
                type="text"
                autoComplete="given-name"
                required
                maxLength={100}
                value={form.prenom}
                disabled={isSubmitting}
                onChange={(event) => updateField('prenom', event.target.value)}
                onBlur={() => handleBlur('prenom')}
                placeholder="Prénom"
                aria-invalid={Boolean(fieldErrors.prenom)}
                aria-describedby={
                  fieldErrors.prenom ? 'register-prenom-error' : undefined
                }
                className="w-full min-w-0 bg-transparent text-[14.5px] font-medium text-[#0B2D17] placeholder:text-[#6D7671] focus:outline-none"
              />
            </div>
            {fieldErrors.prenom ? (
              <p
                id="register-prenom-error"
                role="alert"
                className="mt-1 text-xs font-medium text-red-600"
              >
                {fieldErrors.prenom}
              </p>
            ) : null}
          </div>
        </div>

        {/* Adresse e-mail (facultatif) */}
        <div>
          <label htmlFor="register-email" className="sr-only">
            Adresse e-mail (facultatif)
          </label>
          <div
            className={`flex h-[44px] items-center rounded-[10px] border bg-white px-3.5 transition-colors focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
              fieldErrors.email || fieldErrors.identifiant
                ? 'border-red-500 focus-within:border-red-600'
                : 'border-[#CFD8D2] hover:border-[#A8BFAF] focus-within:border-[#008A2A]'
            }`}
          >
            <Mail
              className="mr-2.5 h-[18px] w-[18px] shrink-0 text-[#0B6B2C]"
              strokeWidth={2}
              aria-hidden="true"
            />
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={150}
              value={form.email}
              disabled={isSubmitting}
              onChange={(event) => updateField('email', event.target.value)}
              onBlur={() => handleBlur('email')}
              placeholder="Adresse e-mail (facultatif)"
              aria-invalid={Boolean(fieldErrors.email || fieldErrors.identifiant)}
              aria-describedby={
                fieldErrors.email ? 'register-email-error' : undefined
              }
              className="w-full min-w-0 bg-transparent text-[14.5px] font-medium text-[#0B2D17] placeholder:text-[#6D7671] focus:outline-none"
            />
          </div>
          {fieldErrors.email ? (
            <p
              id="register-email-error"
              role="alert"
              className="mt-1 text-xs font-medium text-red-600"
            >
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        {/* Téléphone avec sélecteur 245 pays et drapeaux SVG (+224 épinglé en premier) */}
        <div>
          <label htmlFor="register-telephone" className="sr-only">
            Téléphone (facultatif)
          </label>
          <PhoneInput
            id="register-telephone"
            dialCode={form.dialCode}
            phone={form.telephone}
            onDialCodeChange={(dialCode) => updateField('dialCode', dialCode)}
            onPhoneChange={(telephone) => updateField('telephone', telephone)}
            onBlur={() => handleBlur('telephone')}
            error={fieldErrors.telephone}
            placeholder="Téléphone (facultatif)"
            disabled={isSubmitting}
          />
        </div>

        {/* Mention info / erreur champ "identifiant" */}
        {fieldErrors.identifiant ? (
          <p
            role="alert"
            className="flex items-center gap-2 py-0.5 text-xs font-medium text-red-600"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{fieldErrors.identifiant}</span>
          </p>
        ) : (
          <p className="flex items-center gap-2 py-0.5 text-[12.5px] sm:text-[13px] font-semibold text-[#0B2D17]">
            <span
              aria-hidden="true"
              className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#008A2A] font-serif text-[12px] font-bold italic leading-none text-white"
            >
              i
            </span>
            <span>
              Renseignez au moins une adresse e-mail ou un numéro de téléphone.
            </span>
          </p>
        )}

        {/* Mot de passe (sans jamais appliquer trim()) */}
        <div>
          <label htmlFor="register-password" className="sr-only">
            Mot de passe
          </label>
          <div
            className={`flex h-[44px] items-center rounded-[10px] border bg-white px-3.5 transition-colors focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
              fieldErrors.motDePasse
                ? 'border-red-500 focus-within:border-red-600'
                : 'border-[#CFD8D2] hover:border-[#A8BFAF] focus-within:border-[#008A2A]'
            }`}
          >
            <Lock
              className="mr-2.5 h-[18px] w-[18px] shrink-0 text-[#0B6B2C]"
              strokeWidth={2}
              aria-hidden="true"
            />
            <input
              id="register-password"
              name="motDePasse"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              maxLength={128}
              value={form.motDePasse}
              disabled={isSubmitting}
              onChange={(event) =>
                updateField('motDePasse', event.target.value)
              }
              onBlur={() => handleBlur('motDePasse')}
              placeholder="Mot de passe"
              aria-invalid={Boolean(fieldErrors.motDePasse)}
              aria-describedby={
                fieldErrors.motDePasse ? 'register-password-error' : undefined
              }
              className="w-full min-w-0 bg-transparent text-[14.5px] font-medium text-[#0B2D17] placeholder:text-[#6D7671] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword
                  ? 'Masquer le mot de passe'
                  : 'Afficher le mot de passe'
              }
              aria-pressed={showPassword}
              className="ml-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#0B6B2C] transition-colors hover:bg-[#F0FDF4] hover:text-[#075B31] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A]"
            >
              {showPassword ? (
                <Eye className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
              ) : (
                <EyeOff className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.motDePasse ? (
            <p
              id="register-password-error"
              role="alert"
              className="mt-1 text-xs font-medium text-red-600"
            >
              {fieldErrors.motDePasse}
            </p>
          ) : form.motDePasse.length > 0 ? (
            <p className="mt-1 text-[11.5px] tabular-nums text-slate-500">
              {form.motDePasse.length} / 128 caractères
              {form.motDePasse.length < 8
                ? ` · minimum 8 requis`
                : ' · longueur conforme'}
            </p>
          ) : null}
        </div>

        {/* Localisation */}
        <div>
          <label htmlFor="register-localisation" className="sr-only">
            Localisation (ex. : Mamou, Guinée)
          </label>
          <div
            className={`flex h-[44px] items-center rounded-[10px] border bg-white px-3.5 transition-colors focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
              fieldErrors.localisation
                ? 'border-red-500 focus-within:border-red-600'
                : 'border-[#CFD8D2] hover:border-[#A8BFAF] focus-within:border-[#008A2A]'
            }`}
          >
            <MapPin
              className="mr-2.5 h-[18px] w-[18px] shrink-0 text-[#0B6B2C]"
              strokeWidth={2}
              aria-hidden="true"
            />
            <input
              id="register-localisation"
              name="localisation"
              type="text"
              autoComplete="address-level2"
              required
              maxLength={200}
              value={form.localisation}
              disabled={isSubmitting}
              onChange={(event) =>
                updateField('localisation', event.target.value)
              }
              onBlur={() => handleBlur('localisation')}
              placeholder="Localisation (ex. : Mamou, Guinée)"
              aria-invalid={Boolean(fieldErrors.localisation)}
              aria-describedby={
                fieldErrors.localisation
                  ? 'register-localisation-error'
                  : undefined
              }
              className="w-full min-w-0 bg-transparent text-[14.5px] font-medium text-[#0B2D17] placeholder:text-[#6D7671] focus:outline-none"
            />
          </div>
          {fieldErrors.localisation ? (
            <p
              id="register-localisation-error"
              role="alert"
              className="mt-1 text-xs font-medium text-red-600"
            >
              {fieldErrors.localisation}
            </p>
          ) : null}
        </div>

        {/* Langue */}
        <div>
          <label htmlFor="register-langue" className="sr-only">
            Langue
          </label>
          <div
            className={`relative flex h-[44px] items-center rounded-[10px] border bg-white px-3.5 transition-colors focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
              fieldErrors.codeLangue
                ? 'border-red-500 focus-within:border-red-600'
                : 'border-[#CFD8D2] hover:border-[#A8BFAF] focus-within:border-[#008A2A]'
            }`}
          >
            <Globe
              className="mr-2.5 h-[18px] w-[18px] shrink-0 text-[#0B6B2C]"
              strokeWidth={1.9}
              aria-hidden="true"
            />
            <select
              id="register-langue"
              name="codeLangue"
              value={form.codeLangue}
              disabled={isSubmitting}
              onChange={(event) => updateField('codeLangue', event.target.value)}
              aria-invalid={Boolean(fieldErrors.codeLangue)}
              aria-describedby={
                fieldErrors.codeLangue ? 'register-langue-error' : undefined
              }
              className="w-full min-w-0 appearance-none bg-transparent pr-6 text-[14.5px] font-medium text-[#4E5A53] focus:outline-none cursor-pointer"
            >
              <option value="fr">Français</option>
            </select>
            <ChevronDown
              className="pointer-events-none h-4 w-4 shrink-0 text-[#0B6B2C]"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </div>
          {fieldErrors.codeLangue ? (
            <p
              id="register-langue-error"
              role="alert"
              className="mt-1 text-xs font-medium text-red-600"
            >
              {fieldErrors.codeLangue}
            </p>
          ) : null}
        </div>

        {/* Bouton Créer mon compte */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1.5 flex h-[48px] w-full items-center justify-center gap-2.5 rounded-[11px] bg-[#008A2A] px-5 text-[16px] font-bold text-white transition-colors duration-150 hover:bg-[#007323] active:bg-[#005E1C] disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] focus-visible:ring-offset-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-[19px] w-[19px] animate-spin" aria-hidden="true" />
              <span>Création du compte...</span>
            </>
          ) : (
            <>
              <UserPlus className="h-[19px] w-[19px]" strokeWidth={2.2} aria-hidden="true" />
              <span>Créer mon compte</span>
            </>
          )}
        </button>
      </form>

      <SocialAuthBar compact />

      <p className="mt-3 text-center text-[14px] sm:text-[14.5px] font-semibold text-[#0B2D17]">
        Déjà inscrit ?{' '}
        <Link
          to="/login"
          className="font-bold text-[#008A2A] hover:text-[#075B31] underline decoration-[1.5px] underline-offset-[3px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] rounded-sm"
        >
          Se connecter
        </Link>
      </p>
    </AuthLayout>
  );
}
