import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
  Send,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { AuthLayout } from '@/layouts/AuthLayout.jsx';
import { ApiRequestError } from '@/services/api/apiClient.js';
import { authApi } from '../api/authApi.js';
import { loadRememberedEmail } from '../utils/rememberMeStorage.js';
import {
  mapServerFieldErrors,
  validateForgotPasswordForm,
} from '../validations/authValidation.js';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState(() => loadRememberedEmail());
  const [touched, setTouched] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState(null);
  const [serverConfirmation, setServerConfirmation] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(value) {
    setEmail(value);
    setGlobalError(null);
    setServerConfirmation(null);
    if (touched || fieldErrors.email) {
      const { fieldErrors: nextErrors } = validateForgotPasswordForm({
        email: value,
      });
      setFieldErrors(nextErrors);
    }
  }

  function handleBlur() {
    setTouched(true);
    const { fieldErrors: nextErrors } = validateForgotPasswordForm({ email });
    setFieldErrors(nextErrors);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setGlobalError(null);
    setServerConfirmation(null);
    setTouched(true);

    const { payload, fieldErrors: validationErrors } =
      validateForgotPasswordForm({ email });
    if (!payload || Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await authApi.requestPasswordReset(payload);
      // Affiché uniquement si le backend répond réellement avec un succès HTTP
      setServerConfirmation(
        response?.message ||
          "Si un compte correspond à cette adresse e-mail, les instructions de réinitialisation ont été transmises par le serveur.",
      );
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.errors.length > 0) {
          setFieldErrors(mapServerFieldErrors(error.errors));
        }
        if (error.statusCode === 404 || error.statusCode === 501) {
          setGlobalError(
            "Le service de réinitialisation du mot de passe n'est pas encore disponible sur le backend (route POST /api/auth/forgot-password non exposée). Aucune demande n'a été simulée ni envoyée.",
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

  return (
    <AuthLayout variant="forgot">
      <div className="text-center">
        <h1 className="text-[26px] sm:text-[30px] font-extrabold tracking-[-0.015em] text-[#075B31] leading-[1.15]">
          Mot de passe oublié ?
        </h1>
        <p className="mt-1.5 text-[14px] sm:text-[14.5px] leading-relaxed text-[#0B3219]">
          Saisissez l&apos;adresse e-mail liée à votre compte AGRO pour demander
          un jeton de réinitialisation.
        </p>
      </div>

      {globalError ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[13.5px] leading-relaxed text-amber-900"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
          <span>{globalError}</span>
        </div>
      ) : null}

      {serverConfirmation ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-[13.5px] leading-relaxed text-[#14532D]"
        >
          <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#15803D]" aria-hidden="true" />
          <span>{serverConfirmation}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="forgot-email"
            className="mb-1.5 block text-[13.5px] font-semibold text-slate-800"
          >
            Adresse e-mail
          </label>
          <div
            className={`flex h-12 items-center rounded-xl border bg-white px-3.5 transition-colors duration-150 focus-within:ring-2 focus-within:ring-[#15803D]/20 ${
              fieldErrors.email
                ? 'border-red-500 focus-within:border-red-600'
                : 'border-[#CBD8CE] hover:border-[#A8BFAF] focus-within:border-[#15803D]'
            }`}
          >
            <Mail
              className="mr-3 h-[19px] w-[19px] shrink-0 text-[#15803D]"
              strokeWidth={2}
              aria-hidden="true"
            />
            <input
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={150}
              value={email}
              disabled={isSubmitting}
              onChange={(event) => handleChange(event.target.value)}
              onBlur={handleBlur}
              placeholder="ex. moussa@exemple.com"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'forgot-email-error' : undefined}
              className="w-full min-w-0 bg-transparent text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          {fieldErrors.email ? (
            <p
              id="forgot-email-error"
              role="alert"
              className="mt-1.5 text-[12.5px] font-medium text-red-600"
            >
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-[48px] w-full items-center justify-center gap-2.5 rounded-[11px] bg-[#008A2A] px-5 text-[15.5px] font-bold text-white transition-colors duration-150 hover:bg-[#007323] active:bg-[#005E1C] disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] focus-visible:ring-offset-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-[19px] w-[19px] animate-spin" aria-hidden="true" />
              <span>Envoi de la demande...</span>
            </>
          ) : (
            <>
              <Send className="h-[18px] w-[18px]" strokeWidth={2.1} aria-hidden="true" />
              <span>Demander la réinitialisation</span>
            </>
          )}
        </button>
      </form>

      <div className="mt-6 rounded-xl border border-[#E2EAE4] bg-[#F6F8F7] p-4 text-[13px] leading-relaxed text-slate-600">
        <p className="font-semibold text-slate-800">État d&apos;intégration backend</p>
        <p className="mt-1">
          Cette interface transmet la demande à{' '}
          <code className="rounded bg-white px-1.5 py-0.5 text-[12px] text-[#0B4D22] border border-[#DCE5DF]">
            POST /api/auth/forgot-password
          </code>
          . Tant que cette route n&apos;est pas déployée sur le backend, aucune
          réinitialisation n&apos;est simulée.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3 border-t border-[#E2EAE4] pt-5 sm:flex-row sm:items-center sm:justify-between text-[13.5px]">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-semibold text-slate-700 hover:text-[#0B4D22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour à la connexion
        </Link>

        <Link
          to="/reset-password"
          className="inline-flex items-center gap-1.5 font-semibold text-[#15803D] hover:text-[#0B4D22] hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded-sm"
        >
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          J&apos;ai déjà un jeton
        </Link>
      </div>
    </AuthLayout>
  );
}
