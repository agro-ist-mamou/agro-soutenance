import { AlertCircle, Eye, EyeOff, LogIn, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AuthLayout } from '@/layouts/AuthLayout.jsx';
import { ApiRequestError } from '@/services/api/apiClient.js';
import { useAuth } from '../hooks/useAuth.js';
import {
  mapServerFieldErrors,
  validateLoginForm,
} from '../validations/authValidation.js';

export function LoginPage() {
  const { login, authNotice, clearAuthNotice } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    identifiant: '',
    motDePasse: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState(null);
  const [forgotPasswordNotice, setForgotPasswordNotice] = useState(false);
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

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await login(payload);
      await navigate('/compte', { replace: true });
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

  const displayedBanner = globalError ?? authNotice;

  return (
    <AuthLayout variant="login">
      <div className="text-center mb-6 sm:mb-7">
        <h1 className="text-[32px] sm:text-[38px] font-extrabold text-[#075B31] tracking-[-0.015em] leading-[1.15]">
          Heureux de vous revoir !
        </h1>
        <p className="mt-2 text-[16px] sm:text-[17.5px] font-medium text-[#0B3219]">
          Connectez-vous à votre compte AGRO
        </p>
      </div>

      {displayedBanner ? (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{displayedBanner}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Identifiant */}
        <div>
          <label htmlFor="login-identifiant" className="sr-only">
            Email ou numéro de téléphone
          </label>
          <div
            className={`flex items-center rounded-[10px] border bg-white h-[52px] sm:h-[54px] px-4 transition-colors focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
              fieldErrors.identifiant
                ? 'border-red-500 focus-within:border-red-600'
                : 'border-[#CFD8D2] focus-within:border-[#008A2A]'
            }`}
          >
            <Mail
              className="h-[22px] w-[22px] text-[#0B6B2C] mr-3.5 shrink-0"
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
              className="w-full min-w-0 bg-transparent py-2 text-[15.5px] font-medium text-[#0B2D17] placeholder:text-[#6D7671] focus:outline-none"
            />
          </div>
          {fieldErrors.identifiant ? (
            <p
              id="login-identifiant-error"
              className="mt-1 text-xs font-medium text-red-600"
            >
              {fieldErrors.identifiant}
            </p>
          ) : null}
        </div>

        {/* Mot de passe (sans jamais appliquer trim(), sans règle des 8 caractères) */}
        <div>
          <label htmlFor="login-password" className="sr-only">
            Mot de passe
          </label>
          <div
            className={`flex items-center rounded-[10px] border bg-white h-[52px] sm:h-[54px] px-4 transition-colors focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
              fieldErrors.motDePasse
                ? 'border-red-500 focus-within:border-red-600'
                : 'border-[#CFD8D2] focus-within:border-[#008A2A]'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-[22px] w-[22px] text-[#0B6B2C] mr-3.5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="4.5" y="10.5" width="15" height="10" rx="2.2" />
              <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
              <circle cx="12" cy="15.2" r="1.25" fill="currentColor" stroke="none" />
              <path d="M12 16.4v1.4" strokeWidth={1.8} />
            </svg>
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
              className="w-full min-w-0 bg-transparent py-2 text-[15.5px] font-medium text-[#0B2D17] placeholder:text-[#6D7671] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword
                  ? 'Masquer le mot de passe'
                  : 'Afficher le mot de passe'
              }
              className="ml-2 p-1 text-[#0B6B2C] hover:text-[#075B31] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] cursor-pointer"
            >
              {showPassword ? (
                <Eye className="h-[22px] w-[22px]" strokeWidth={2.05} aria-hidden="true" />
              ) : (
                <EyeOff className="h-[22px] w-[22px]" strokeWidth={2.05} aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.motDePasse ? (
            <p
              id="login-password-error"
              className="mt-1 text-xs font-medium text-red-600"
            >
              {fieldErrors.motDePasse}
            </p>
          ) : null}
        </div>

        <div className="flex justify-end pt-0.5">
          <button
            type="button"
            onClick={() => setForgotPasswordNotice((prev) => !prev)}
            className="text-[15.5px] font-semibold text-[#008A2A] hover:text-[#075B31] underline decoration-[1.5px] underline-offset-[3px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] rounded-sm"
          >
            Mot de passe oublié ?
          </button>
        </div>

        {forgotPasswordNotice ? (
          <p
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-[#0B5E1C]"
          >
            La réinitialisation du mot de passe sera disponible prochainement.
            Contactez votre administrateur AGRO en cas d&apos;oubli.
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full h-[54px] sm:h-[56px] inline-flex items-center justify-center gap-3 rounded-[12px] bg-[#008A2A] hover:bg-[#007323] active:bg-[#005E1C] disabled:opacity-60 disabled:cursor-not-allowed px-5 text-[18.5px] sm:text-[19px] font-semibold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#008A2A]"
        >
          <LogIn className="h-[24px] w-[24px]" strokeWidth={2.2} aria-hidden="true" />
          <span>{isSubmitting ? 'Connexion...' : 'Se connecter'}</span>
        </button>
      </form>

      <div className="my-5 flex items-center gap-4">
        <span className="h-px flex-1 bg-[#D8DFDA]" aria-hidden="true" />
        <span className="text-[14.5px] font-bold text-[#0B2D17]">OU</span>
        <span className="h-px flex-1 bg-[#D8DFDA]" aria-hidden="true" />
      </div>

      <p className="text-center text-[15.5px] sm:text-[16px] font-medium text-[#0B2D17]">
        Pas encore de compte ?{' '}
        <Link
          to="/register"
          className="font-bold text-[#008A2A] hover:text-[#075B31] underline decoration-[1.5px] underline-offset-[3px]"
        >
          Créer un compte
        </Link>
      </p>
    </AuthLayout>
  );
}
