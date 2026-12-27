import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { AuthLayout } from '@/layouts/AuthLayout.jsx';
import { ApiRequestError } from '@/services/api/apiClient.js';
import { authApi } from '../api/authApi.js';
import {
  mapServerFieldErrors,
  validateResetPasswordForm,
} from '../validations/authValidation.js';

function readInitialTokenFromHash() {
  if (typeof window === 'undefined' || !window.location.hash) {
    return '';
  }
  const params = new URLSearchParams(window.location.hash.slice(1));
  return params.get('token') ?? '';
}

export function ResetPasswordPage() {
  const location = useLocation();
  const [form, setForm] = useState(() => ({
    token: readInitialTokenFromHash(),
    nouveauMotDePasse: '',
    confirmationMotDePasse: '',
  }));
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState(null);
  const [serverSuccess, setServerSuccess] = useState(null);
  const [routeNotice, setRouteNotice] = useState(() =>
    typeof location.state?.resetNotice === 'string'
      ? {
          message: location.state.resetNotice,
          tone: location.state.noticeTone === 'success' ? 'success' : 'warning',
        }
      : null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Efface immédiatement un éventuel fragment #token=... de la barre d'adresse
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash.includes('token=')) {
      window.history.replaceState(
        null,
        document.title,
        window.location.pathname + window.location.search,
      );
    }
  }, []);

  function computeVisibleErrors(nextForm, nextTouched) {
    const { fieldErrors: allErrors } = validateResetPasswordForm(nextForm);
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
    setServerSuccess(null);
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
    setServerSuccess(null);
    setRouteNotice(null);

    const allTouched = {
      token: true,
      nouveauMotDePasse: true,
      confirmationMotDePasse: true,
    };
    setTouched(allTouched);

    const { payload, fieldErrors: validationErrors } =
      validateResetPasswordForm(form);
    if (!payload || Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      // Transmission du jeton exclusivement dans le corps JSON d'une requête POST
      const response = await authApi.confirmPasswordReset(payload);
      setServerSuccess(
        response?.message ||
          'Votre mot de passe a été mis à jour. Vous pouvez maintenant vous connecter.',
      );
      setForm({ token: '', nouveauMotDePasse: '', confirmationMotDePasse: '' });
      setTouched({});
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.errors.length > 0) {
          setFieldErrors(mapServerFieldErrors(error.errors));
        }
        if (error.statusCode === 404 || error.statusCode === 501) {
          setGlobalError(
            "La route POST /api/auth/reset-password n'est pas encore exposée par le backend. Aucun mot de passe n'a été modifié ni simulé.",
          );
        } else if (error.statusCode === 429) {
          setGlobalError(
            'Trop de tentatives récentes. Veuillez patienter avant de réessayer.',
          );
        } else if (error.statusCode !== 400 || error.errors.length === 0) {
          setGlobalError(error.message);
        }
      } else {
        setGlobalError(
          'Impossible de contacter le serveur pour le moment. Vérifiez votre connexion.',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const passwordLength = form.nouveauMotDePasse.length;
  const passwordOk = passwordLength >= 8 && passwordLength <= 128;

  return (
    <AuthLayout variant="reset">
      <div className="text-center">
        <h1 className="text-[26px] sm:text-[30px] font-extrabold tracking-[-0.015em] text-[#075B31] leading-[1.15]">
          Nouveau mot de passe
        </h1>
        <p className="mt-1.5 text-[14px] sm:text-[14.5px] leading-relaxed text-[#0B3219]">
          Collez le jeton reçu puis choisissez un nouveau mot de passe de 8 à
          128 caractères. Le jeton est transmis dans le corps de la requête POST.
        </p>
      </div>

      {routeNotice && !globalError && !serverSuccess ? (
        <div
          role={routeNotice.tone === 'success' ? 'status' : 'alert'}
          aria-live="polite"
          className={`mt-5 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[13.5px] leading-relaxed ${
            routeNotice.tone === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-[#14532D]'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {routeNotice.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#15803D]" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
          )}
          <span>{routeNotice.message}</span>
        </div>
      ) : null}

      {globalError ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[13.5px] leading-relaxed text-amber-900"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
          <span>{globalError}</span>
        </div>
      ) : null}

      {serverSuccess ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-[13.5px] leading-relaxed text-[#14532D]"
        >
          <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#15803D]" aria-hidden="true" />
          <span>{serverSuccess}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="reset-token"
            className="mb-1.5 block text-[13.5px] font-semibold text-slate-800"
          >
            Jeton de réinitialisation
          </label>
          <div
            className={`flex h-12 items-center rounded-xl border bg-white px-3.5 transition-colors duration-150 focus-within:ring-2 focus-within:ring-[#15803D]/20 ${
              fieldErrors.token
                ? 'border-red-500 focus-within:border-red-600'
                : 'border-[#CBD8CE] hover:border-[#A8BFAF] focus-within:border-[#15803D]'
            }`}
          >
            <KeyRound
              className="mr-3 h-[19px] w-[19px] shrink-0 text-[#15803D]"
              strokeWidth={2}
              aria-hidden="true"
            />
            <input
              id="reset-token"
              name="token"
              type="text"
              autoComplete="one-time-code"
              required
              maxLength={256}
              value={form.token}
              disabled={isSubmitting}
              onChange={(event) => updateField('token', event.target.value)}
              onBlur={() => handleBlur('token')}
              placeholder="Collez le jeton à usage unique"
              aria-invalid={Boolean(fieldErrors.token)}
              aria-describedby={fieldErrors.token ? 'reset-token-error' : undefined}
              className="w-full min-w-0 bg-transparent text-[14.5px] font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          {fieldErrors.token ? (
            <p
              id="reset-token-error"
              role="alert"
              className="mt-1.5 text-[12.5px] font-medium text-red-600"
            >
              {fieldErrors.token}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="reset-password"
            className="mb-1.5 block text-[13.5px] font-semibold text-slate-800"
          >
            Nouveau mot de passe
          </label>
          <div
            className={`flex h-12 items-center rounded-xl border bg-white px-3.5 transition-colors duration-150 focus-within:ring-2 focus-within:ring-[#15803D]/20 ${
              fieldErrors.nouveauMotDePasse
                ? 'border-red-500 focus-within:border-red-600'
                : 'border-[#CBD8CE] hover:border-[#A8BFAF] focus-within:border-[#15803D]'
            }`}
          >
            <Lock
              className="mr-3 h-[19px] w-[19px] shrink-0 text-[#15803D]"
              strokeWidth={2}
              aria-hidden="true"
            />
            <input
              id="reset-password"
              name="nouveauMotDePasse"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              maxLength={128}
              value={form.nouveauMotDePasse}
              disabled={isSubmitting}
              onChange={(event) =>
                updateField('nouveauMotDePasse', event.target.value)
              }
              onBlur={() => handleBlur('nouveauMotDePasse')}
              placeholder="8 à 128 caractères"
              aria-invalid={Boolean(fieldErrors.nouveauMotDePasse)}
              aria-describedby={
                fieldErrors.nouveauMotDePasse
                  ? 'reset-password-error'
                  : 'reset-password-hint'
              }
              className="w-full min-w-0 bg-transparent text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword
                  ? 'Masquer le nouveau mot de passe'
                  : 'Afficher le nouveau mot de passe'
              }
              aria-pressed={showPassword}
              className="ml-2 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-[#F0FDF4] hover:text-[#15803D] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
            >
              {showPassword ? (
                <Eye className="h-[19px] w-[19px]" strokeWidth={2} aria-hidden="true" />
              ) : (
                <EyeOff className="h-[19px] w-[19px]" strokeWidth={2} aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.nouveauMotDePasse ? (
            <p
              id="reset-password-error"
              role="alert"
              className="mt-1.5 text-[12.5px] font-medium text-red-600"
            >
              {fieldErrors.nouveauMotDePasse}
            </p>
          ) : (
            <p
              id="reset-password-hint"
              className={`mt-1.5 text-[12px] ${
                passwordOk ? 'text-[#15803D] font-medium' : 'text-slate-500'
              }`}
            >
              <span className="tabular-nums">{passwordLength}</span> / 128 caractères
              {passwordOk ? ' · Longueur valide' : ' (minimum 8 requis)'}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reset-password-confirm"
            className="mb-1.5 block text-[13.5px] font-semibold text-slate-800"
          >
            Confirmer le nouveau mot de passe
          </label>
          <div
            className={`flex h-12 items-center rounded-xl border bg-white px-3.5 transition-colors duration-150 focus-within:ring-2 focus-within:ring-[#15803D]/20 ${
              fieldErrors.confirmationMotDePasse
                ? 'border-red-500 focus-within:border-red-600'
                : 'border-[#CBD8CE] hover:border-[#A8BFAF] focus-within:border-[#15803D]'
            }`}
          >
            <ShieldCheck
              className="mr-3 h-[19px] w-[19px] shrink-0 text-[#15803D]"
              strokeWidth={2}
              aria-hidden="true"
            />
            <input
              id="reset-password-confirm"
              name="confirmationMotDePasse"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              required
              maxLength={128}
              value={form.confirmationMotDePasse}
              disabled={isSubmitting}
              onChange={(event) =>
                updateField('confirmationMotDePasse', event.target.value)
              }
              onBlur={() => handleBlur('confirmationMotDePasse')}
              placeholder="Saisissez à nouveau le mot de passe"
              aria-invalid={Boolean(fieldErrors.confirmationMotDePasse)}
              aria-describedby={
                fieldErrors.confirmationMotDePasse
                  ? 'reset-confirm-error'
                  : undefined
              }
              className="w-full min-w-0 bg-transparent text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={
                showConfirm
                  ? 'Masquer la confirmation du mot de passe'
                  : 'Afficher la confirmation du mot de passe'
              }
              aria-pressed={showConfirm}
              className="ml-2 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-[#F0FDF4] hover:text-[#15803D] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
            >
              {showConfirm ? (
                <Eye className="h-[19px] w-[19px]" strokeWidth={2} aria-hidden="true" />
              ) : (
                <EyeOff className="h-[19px] w-[19px]" strokeWidth={2} aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.confirmationMotDePasse ? (
            <p
              id="reset-confirm-error"
              role="alert"
              className="mt-1.5 text-[12.5px] font-medium text-red-600"
            >
              {fieldErrors.confirmationMotDePasse}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 flex h-[48px] w-full items-center justify-center gap-2.5 rounded-[11px] bg-[#008A2A] px-5 text-[15.5px] font-bold text-white transition-colors duration-150 hover:bg-[#007323] active:bg-[#005E1C] disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] focus-visible:ring-offset-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-[19px] w-[19px] animate-spin" aria-hidden="true" />
              <span>Mise à jour en cours...</span>
            </>
          ) : (
            <>
              <ShieldCheck className="h-[19px] w-[19px]" strokeWidth={2.1} aria-hidden="true" />
              <span>Enregistrer le nouveau mot de passe</span>
            </>
          )}
        </button>
      </form>

      <div className="mt-6 flex flex-col gap-3 border-t border-[#E2EAE4] pt-5 sm:flex-row sm:items-center sm:justify-between text-[13.5px]">
        <Link
          to="/forgot-password"
          className="inline-flex items-center gap-1.5 font-semibold text-slate-700 hover:text-[#0B4D22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Demander un autre jeton
        </Link>

        <Link
          to="/login"
          className="font-semibold text-[#15803D] hover:text-[#0B4D22] hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded-sm"
        >
          Retour à la connexion
        </Link>
      </div>
    </AuthLayout>
  );
}
