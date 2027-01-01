import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Mail,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { FieldLabel } from '@/components/forms/FieldLabel.jsx';
import { AuthLayout } from '@/layouts/AuthLayout.jsx';
import { ApiRequestError } from '@/services/api/apiClient.js';
import { SocialAuthBar } from '../components/SocialAuthBar.jsx';
import { useAuth } from '../hooks/useAuth.js';
import {
  loadRememberedEmail,
  syncRememberedEmail,
} from '../utils/rememberMeStorage.js';
import {
  mapServerFieldErrors,
  validateLoginForm,
} from '../validations/authValidation.js';

const GOOGLE_STATUS_MESSAGES = {
  suspendu: 'Ce compte est suspendu. Contactez le support AGRO.',
  banni: 'Ce compte est banni.',
  'compte-existant':
    "Cette adresse e-mail est déjà associée à un compte AGRO. Connectez-vous avec votre identifiant habituel pour lier Google depuis votre compte.",
  annule: "La connexion avec Google a été annulée.",
  erreur:
    "La connexion avec Google n'a pas pu aboutir. Veuillez réessayer ou utiliser votre identifiant AGRO.",
};

export function LoginPage() {
  const { login, authNotice, clearAuthNotice } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const googleStatus = searchParams.get('google');
  const googleMessage = googleStatus
    ? GOOGLE_STATUS_MESSAGES[googleStatus] ?? GOOGLE_STATUS_MESSAGES.erreur
    : null;

  const [initialEmail] = useState(() => loadRememberedEmail());
  const [form, setForm] = useState({
    identifiant: initialEmail,
    motDePasse: '',
  });
  const [rememberEmail, setRememberEmail] = useState(Boolean(initialEmail));
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function computeVisibleErrors(nextForm, nextTouched) {
    const { fieldErrors: allErrors } = validateLoginForm(nextForm);
    const visibleErrors = {};
    for (const key of Object.keys(allErrors)) {
      if (nextTouched[key]) {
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
    if (googleStatus) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('google');
      setSearchParams(nextParams, { replace: true });
    }
    if (touched[key] || fieldErrors[key]) {
      setFieldErrors(computeVisibleErrors(nextForm, touched));
    }
  }

  function handleRememberChange(event) {
    const checked = event.target.checked;
    setRememberEmail(checked);
    // Si décochée, supprime immédiatement toute adresse e-mail mémorisée
    if (!checked) {
      syncRememberedEmail({ remember: false, identifier: '' });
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

    const allTouched = { identifiant: true, motDePasse: true };
    setTouched(allTouched);

    const { payload, fieldErrors: validationErrors } = validateLoginForm(form);
    if (!payload || Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    // Mémorise uniquement une adresse e-mail valide si la case est cochée ;
    // jamais le mot de passe, jamais un numéro de téléphone.
    syncRememberedEmail({
      remember: rememberEmail,
      identifier: payload.identifiant,
    });

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await login(payload);
      await navigate('/profils/ajouter', { replace: true });
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.errors.length > 0) {
          setFieldErrors(mapServerFieldErrors(error.errors));
        }
        if (error.statusCode !== 400 || error.errors.length === 0) {
          setGlobalError(error.message);
        }
      } else {
        setGlobalError('Une erreur inattendue est survenue.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const displayedBanner = globalError ?? googleMessage ?? authNotice;

  return (
    <AuthLayout variant="login">
      <div className="text-center mb-4">
        <h1 className="text-[26px] sm:text-[32px] font-extrabold text-[#075B31] tracking-[-0.015em] leading-[1.12]">
          Heureux de vous revoir !
        </h1>
        <p className="mt-1.5 text-[14.5px] sm:text-[15.5px] font-medium text-[#0B3219]">
          Connectez-vous à votre compte AGRO
        </p>
      </div>

      {displayedBanner ? (
        <div
          role="alert"
          className="mb-3.5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] leading-snug text-red-700"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{displayedBanner}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        {/* Email ou numéro de téléphone */}
        <div>
          <FieldLabel htmlFor="login-identifiant" required>
            Adresse e-mail ou numéro de téléphone
          </FieldLabel>
          <div
            className={`flex h-11.5 items-center rounded-[10px] border bg-white px-3.5 transition-colors duration-150 focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
              fieldErrors.identifiant
                ? 'border-red-500 focus-within:border-red-600'
                : 'border-[#CFD8D2] hover:border-[#A8BFAF] focus-within:border-[#008A2A]'
            }`}
          >
            <Mail
              className="mr-2.5 h-4.75 w-4.75 shrink-0 text-[#0B6B2C]"
              strokeWidth={2}
              aria-hidden="true"
            />
            <input
              id="login-identifiant"
              name="identifiant"
              type="text"
              autoComplete="username"
              required
              maxLength={150}
              value={form.identifiant}
              disabled={isSubmitting}
              onChange={(event) =>
                updateField('identifiant', event.target.value)
              }
              onBlur={() => handleBlur('identifiant')}
              placeholder="Email ou numéro de téléphone"
              aria-invalid={Boolean(fieldErrors.identifiant)}
              aria-describedby={
                fieldErrors.identifiant ? 'login-identifiant-error' : undefined
              }
              className="w-full min-w-0 bg-transparent text-[14.5px] font-medium text-[#0B2D17] placeholder:text-[#6D7671] focus:outline-none"
            />
          </div>
          {fieldErrors.identifiant ? (
            <p
              id="login-identifiant-error"
              role="alert"
              className="mt-1 text-xs font-medium text-red-600"
            >
              {fieldErrors.identifiant}
            </p>
          ) : null}
        </div>

        {/* Mot de passe (sans trim(), sans contrainte de 8 caractères au login) */}
        <div>
          <FieldLabel htmlFor="login-password" required>
            Mot de passe
          </FieldLabel>
          <div
            className={`flex h-11.5 items-center rounded-[10px] border bg-white px-3.5 transition-colors duration-150 focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
              fieldErrors.motDePasse
                ? 'border-red-500 focus-within:border-red-600'
                : 'border-[#CFD8D2] hover:border-[#A8BFAF] focus-within:border-[#008A2A]'
            }`}
          >
            <Lock
              className="mr-2.5 h-4.75 w-4.75 shrink-0 text-[#0B6B2C]"
              strokeWidth={2}
              aria-hidden="true"
            />
            <input
              id="login-password"
              name="motDePasse"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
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
                fieldErrors.motDePasse ? 'login-password-error' : undefined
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
                <Eye className="h-4.75 w-4.75" strokeWidth={2} aria-hidden="true" />
              ) : (
                <EyeOff className="h-4.75 w-4.75" strokeWidth={2} aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.motDePasse ? (
            <p
              id="login-password-error"
              role="alert"
              className="mt-1 text-xs font-medium text-red-600"
            >
              {fieldErrors.motDePasse}
            </p>
          ) : null}
        </div>

        {/* Se souvenir de moi + Mot de passe oublié ? */}
        <div className="flex flex-col gap-2 pt-0.5 sm:flex-row sm:items-center sm:justify-between">
          <label
            htmlFor="login-remember"
            className="inline-flex items-center gap-2 cursor-pointer select-none"
          >
            <input
              id="login-remember"
              name="rememberEmail"
              type="checkbox"
              checked={rememberEmail}
              disabled={isSubmitting}
              onChange={handleRememberChange}
              className="h-4 w-4 rounded border-[#B7C8BC] accent-[#008A2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] focus-visible:ring-offset-2 cursor-pointer"
            />
            <span className="text-[13.5px] font-semibold text-[#0B2D17]">
              Se souvenir de moi
            </span>
          </label>

          <Link
            to="/forgot-password"
            className="self-start sm:self-center text-[13.5px] font-bold text-[#008A2A] underline decoration-[1.5px] underline-offset-[3px] hover:text-[#075B31] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] rounded-sm"
          >
            Mot de passe oublié ?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 flex h-12 w-full items-center justify-center gap-2.5 rounded-[11px] bg-[#008A2A] px-5 text-[16px] font-bold text-white transition-colors duration-150 hover:bg-[#007323] active:bg-[#005E1C] disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] focus-visible:ring-offset-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4.75 w-4.75 animate-spin" aria-hidden="true" />
              <span>Connexion en cours...</span>
            </>
          ) : (
            <>
              <LogIn className="h-4.75 w-4.75" strokeWidth={2.2} aria-hidden="true" />
              <span>Se connecter</span>
            </>
          )}
        </button>
      </form>

      <SocialAuthBar />

      <p className="mt-4 text-center text-[14px] sm:text-[14.5px] font-semibold text-[#0B2D17]">
        Pas encore de compte ?{' '}
        <Link
          to="/register"
          className="font-bold text-[#008A2A] hover:text-[#075B31] underline decoration-[1.5px] underline-offset-[3px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] rounded-sm"
        >
          Créer un compte
        </Link>
      </p>
    </AuthLayout>
  );
}
