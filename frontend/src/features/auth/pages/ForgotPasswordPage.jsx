import {
  AlertCircle,
  ArrowLeft,
  KeyRound,
  Loader2,
  Mail,
  Send,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { FieldLabel } from '@/components/forms/FieldLabel.jsx';
import { AuthLayout } from '@/layouts/AuthLayout.jsx';
import { ApiRequestError } from '@/services/api/apiClient.js';
import { authApi } from '../api/authApi.js';
import { loadRememberedEmail } from '../utils/rememberMeStorage.js';
import {
  mapServerFieldErrors,
  validateForgotPasswordForm,
} from '../validations/authValidation.js';

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [identifiant, setIdentifiant] = useState(() => loadRememberedEmail());
  const [touched, setTouched] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(value) {
    setIdentifiant(value);
    setGlobalError(null);
    if (touched || fieldErrors.identifiant) {
      const { fieldErrors: nextErrors } = validateForgotPasswordForm({
        identifiant: value,
      });
      setFieldErrors(nextErrors);
    }
  }

  function handleBlur() {
    setTouched(true);
    const { fieldErrors: nextErrors } = validateForgotPasswordForm({
      identifiant,
    });
    setFieldErrors(nextErrors);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setGlobalError(null);
    setTouched(true);

    const { payload, fieldErrors: validationErrors } =
      validateForgotPasswordForm({ identifiant });
    if (!payload || Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await authApi.requestPasswordReset(payload);
      // Transmission de l'identifiant uniquement en mémoire React (jamais dans l'URL ni localStorage)
      await navigate('/reset-password', {
        state: {
          identifiant: payload.identifiant,
          resetNotice:
            response?.message ||
            'Si un compte existe, un code a été envoyé.',
          noticeTone: 'success',
        },
      });
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.errors.length > 0) {
          setFieldErrors(mapServerFieldErrors(error.errors));
        }
        if (error.statusCode === 404 || error.statusCode === 501) {
          setGlobalError(
            "Le service de récupération du mot de passe n'est pas encore disponible pour le moment. Veuillez réessayer plus tard.",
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
          Saisissez votre adresse e-mail ou votre numéro de téléphone associé à
          votre compte AGRO pour recevoir un code de vérification.
        </p>
      </div>

      {globalError ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[13.5px] leading-relaxed text-amber-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>{globalError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div>
          <FieldLabel
            htmlFor="forgot-identifiant"
            required
            labelClassName="text-[13.5px] font-semibold text-slate-800"
          >
            Adresse e-mail ou numéro de téléphone
          </FieldLabel>
          <div
            className={`flex h-12 items-center rounded-xl border bg-white px-3.5 transition-colors duration-150 focus-within:ring-2 focus-within:ring-[#15803D]/20 ${
              fieldErrors.identifiant
                ? 'border-red-500 focus-within:border-red-600'
                : 'border-[#CBD8CE] hover:border-[#A8BFAF] focus-within:border-[#15803D]'
            }`}
          >
            <Mail
              className="mr-3 h-4.75 w-4.75 shrink-0 text-[#15803D]"
              strokeWidth={2}
              aria-hidden="true"
            />
            <input
              id="forgot-identifiant"
              name="identifiant"
              type="text"
              autoComplete="username"
              required
              maxLength={150}
              value={identifiant}
              disabled={isSubmitting}
              onChange={(event) => handleChange(event.target.value)}
              onBlur={handleBlur}
              placeholder="moussa@agro.gn ou +224620000000"
              aria-invalid={Boolean(fieldErrors.identifiant)}
              aria-describedby={
                fieldErrors.identifiant
                  ? 'forgot-identifiant-error'
                  : 'forgot-identifiant-hint'
              }
              className="w-full min-w-0 bg-transparent text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          {fieldErrors.identifiant ? (
            <p
              id="forgot-identifiant-error"
              role="alert"
              className="mt-1.5 text-[12.5px] font-medium text-red-600"
            >
              {fieldErrors.identifiant}
            </p>
          ) : (
            <p
              id="forgot-identifiant-hint"
              className="mt-1.5 text-[12px] text-slate-500"
            >
              Renseignez l&apos;un ou l&apos;autre de vos identifiants.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[11px] bg-[#008A2A] px-5 text-[15.5px] font-bold text-white transition-colors duration-150 hover:bg-[#007323] active:bg-[#005E1C] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] focus-visible:ring-offset-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4.75 w-4.75 animate-spin" aria-hidden="true" />
              <span>Envoi de la demande...</span>
            </>
          ) : (
            <>
              <Send className="h-4.5 w-4.5" strokeWidth={2.1} aria-hidden="true" />
              <span>Demander la réinitialisation</span>
            </>
          )}
        </button>
      </form>

      <div className="mt-6 flex flex-col gap-3 border-t border-[#E2EAE4] pt-5 text-[13.5px] sm:flex-row sm:items-center sm:justify-between">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 rounded-sm font-semibold text-slate-700 hover:text-agro-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour à la connexion
        </Link>

        <Link
          to="/reset-password"
          className="inline-flex items-center gap-1.5 rounded-sm font-semibold text-[#15803D] underline-offset-4 hover:text-agro-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
        >
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          J&apos;ai déjà un code
        </Link>
      </div>
    </AuthLayout>
  );
}
