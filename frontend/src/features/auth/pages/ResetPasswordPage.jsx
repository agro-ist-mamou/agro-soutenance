import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { FieldLabel } from '@/components/forms/FieldLabel.jsx';
import { AuthLayout } from '@/layouts/AuthLayout.jsx';
import { ApiRequestError } from '@/services/api/apiClient.js';
import { authApi } from '../api/authApi.js';
import {
  mapServerFieldErrors,
  validateResetPasswordForm,
  validateVerifyOtpForm,
} from '../validations/authValidation.js';

export function ResetPasswordPage() {
  const location = useLocation();
  const initialIdentifiant =
    typeof location.state?.identifiant === 'string'
      ? location.state.identifiant
      : '';

  // Le code OTP et l'identifiant restent exclusivement en mémoire React
  const [step, setStep] = useState('verify'); // 'verify' | 'reset' | 'done'
  const [form, setForm] = useState({
    identifiant: initialIdentifiant,
    code: '',
    nouveauMotDePasse: '',
    confirmationMotDePasse: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState(null);
  const [routeNotice, setRouteNotice] = useState(() =>
    typeof location.state?.resetNotice === 'string'
      ? {
          message: location.state.resetNotice,
          tone: location.state.noticeTone === 'success' ? 'success' : 'warning',
        }
      : null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  function computeVisibleErrors(nextForm, nextTouched) {
    const { fieldErrors: allErrors } =
      step === 'verify'
        ? validateVerifyOtpForm(nextForm)
        : validateResetPasswordForm(nextForm);
    const visibleErrors = {};
    for (const key of Object.keys(allErrors)) {
      if (nextTouched[key]) {
        visibleErrors[key] = allErrors[key];
      }
    }
    return visibleErrors;
  }

  function updateField(key, value) {
    const nextValue =
      key === 'code' ? value.replace(/\D/g, '').slice(0, 6) : value;
    const nextForm = { ...form, [key]: nextValue };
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

  async function handleVerifySubmit(event) {
    event.preventDefault();
    setGlobalError(null);
    setRouteNotice(null);

    const verifyTouched = { identifiant: true, code: true };
    setTouched(verifyTouched);

    const { payload, fieldErrors: validationErrors } =
      validateVerifyOtpForm(form);
    if (!payload || Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await authApi.verifyResetOtp(payload);
      if (response?.valide === true) {
        setForm((prev) => ({
          ...prev,
          identifiant: payload.identifiant,
          code: payload.code,
        }));
        setTouched({});
        setStep('reset');
        setRouteNotice({
          message:
            'Code vérifié. Choisissez maintenant votre nouveau mot de passe.',
          tone: 'success',
        });
        return;
      }
      setFieldErrors({ code: 'Code invalide ou expiré.' });
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.errors.length > 0) {
          setFieldErrors(mapServerFieldErrors(error.errors));
        }
        if (error.statusCode === 404 || error.statusCode === 501) {
          setGlobalError(
            "Le service de vérification du code n'est pas encore disponible pour le moment. Veuillez réessayer plus tard.",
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

  async function handleResetSubmit(event) {
    event.preventDefault();
    setGlobalError(null);
    setRouteNotice(null);

    const allTouched = {
      identifiant: true,
      code: true,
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
      // Réponse attendue : 204 sans contenu ; aucune connexion automatique créée
      await authApi.confirmPasswordReset(payload);
      setForm({
        identifiant: '',
        code: '',
        nouveauMotDePasse: '',
        confirmationMotDePasse: '',
      });
      setTouched({});
      setStep('done');
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.errors.length > 0) {
          const mapped = mapServerFieldErrors(error.errors);
          setFieldErrors(mapped);
          if (mapped.code) {
            setStep('verify');
          }
        }
        if (error.statusCode === 404 || error.statusCode === 501) {
          setGlobalError(
            "Le service de réinitialisation du mot de passe n'est pas encore disponible pour le moment. Veuillez réessayer plus tard.",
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
        <h1 className="text-agro-page font-bold tracking-tight text-[#075B31] leading-tight">
          {step === 'verify'
            ? 'Vérifier votre code'
            : step === 'reset'
              ? 'Nouveau mot de passe'
              : 'Mot de passe mis à jour'}
        </h1>
        <p className="mt-1.5 text-agro-ui sm:text-agro-body leading-relaxed text-[#0B3219]">
          {step === 'verify'
            ? 'Saisissez votre identifiant et le code de vérification à 6 chiffres reçu.'
            : step === 'reset'
              ? 'Choisissez un nouveau mot de passe de 8 à 128 caractères.'
              : 'Votre mot de passe a été réinitialisé. Vous pouvez maintenant vous connecter.'}
        </p>
      </div>

      {routeNotice && !globalError && step !== 'done' ? (
        <div
          role={routeNotice.tone === 'success' ? 'status' : 'alert'}
          aria-live="polite"
          className={`mt-5 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-agro-ui leading-relaxed ${
            routeNotice.tone === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-[#14532D]'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {routeNotice.tone === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          )}
          <span>{routeNotice.message}</span>
        </div>
      ) : null}

      {globalError ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-agro-ui leading-relaxed text-amber-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>{globalError}</span>
        </div>
      ) : null}

      {step === 'verify' ? (
        <form onSubmit={handleVerifySubmit} noValidate className="mt-6 space-y-4">
          <div>
            <FieldLabel
              htmlFor="reset-identifiant"
              required
              labelClassName="text-agro-ui font-semibold text-slate-800"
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
                id="reset-identifiant"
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
                placeholder="moussa@agro.gn ou +224620000000"
                aria-invalid={Boolean(fieldErrors.identifiant)}
                aria-describedby={
                  fieldErrors.identifiant ? 'reset-identifiant-error' : undefined
                }
                className="w-full min-w-0 bg-transparent text-agro-body text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            {fieldErrors.identifiant ? (
              <p
                id="reset-identifiant-error"
                role="alert"
                className="mt-1.5 text-agro-meta font-medium text-red-600"
              >
                {fieldErrors.identifiant}
              </p>
            ) : null}
          </div>

          <div>
            <FieldLabel
              htmlFor="reset-code"
              required
              labelClassName="text-agro-ui font-semibold text-slate-800"
            >
              Code de vérification (6 chiffres)
            </FieldLabel>
            <div
              className={`flex h-12 items-center rounded-xl border bg-white px-3.5 transition-colors duration-150 focus-within:ring-2 focus-within:ring-[#15803D]/20 ${
                fieldErrors.code
                  ? 'border-red-500 focus-within:border-red-600'
                  : 'border-[#CBD8CE] hover:border-[#A8BFAF] focus-within:border-[#15803D]'
              }`}
            >
              <KeyRound
                className="mr-3 h-4.75 w-4.75 shrink-0 text-[#15803D]"
                strokeWidth={2}
                aria-hidden="true"
              />
              <input
                id="reset-code"
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={6}
                value={form.code}
                disabled={isSubmitting}
                onChange={(event) => updateField('code', event.target.value)}
                onBlur={() => handleBlur('code')}
                placeholder="000000"
                aria-invalid={Boolean(fieldErrors.code)}
                aria-describedby={
                  fieldErrors.code ? 'reset-code-error' : 'reset-code-hint'
                }
                className="w-full min-w-0 bg-transparent font-sans tabular-nums text-base tracking-[0.28em] text-slate-900 placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            {fieldErrors.code ? (
              <p
                id="reset-code-error"
                role="alert"
                className="mt-1.5 text-agro-meta font-medium text-red-600"
              >
                {fieldErrors.code}
              </p>
            ) : (
              <p id="reset-code-hint" className="mt-1.5 text-agro-caption text-slate-500">
                Code numérique valable 10 minutes.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[11px] bg-[#008A2A] px-5 text-agro-body font-bold text-white transition-colors duration-150 hover:bg-[#007323] active:bg-[#005E1C] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] focus-visible:ring-offset-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4.75 w-4.75 animate-spin" aria-hidden="true" />
                <span>Vérification en cours...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-4.75 w-4.75" strokeWidth={2.1} aria-hidden="true" />
                <span>Vérifier le code</span>
              </>
            )}
          </button>
        </form>
      ) : step === 'reset' ? (
        <form onSubmit={handleResetSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <FieldLabel
              htmlFor="reset-password"
              required
              labelClassName="text-agro-ui font-semibold text-slate-800"
            >
              Nouveau mot de passe
            </FieldLabel>
            <div
              className={`flex h-12 items-center rounded-xl border bg-white px-3.5 transition-colors duration-150 focus-within:ring-2 focus-within:ring-[#15803D]/20 ${
                fieldErrors.nouveauMotDePasse
                  ? 'border-red-500 focus-within:border-red-600'
                  : 'border-[#CBD8CE] hover:border-[#A8BFAF] focus-within:border-[#15803D]'
              }`}
            >
              <Lock
                className="mr-3 h-4.75 w-4.75 shrink-0 text-[#15803D]"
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
                className="w-full min-w-0 bg-transparent text-agro-body text-slate-900 placeholder:text-slate-400 focus:outline-none"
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
                className="ml-2 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-[#F0FDF4] hover:text-[#15803D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
              >
                {showPassword ? (
                  <Eye className="h-4.75 w-4.75" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <EyeOff className="h-4.75 w-4.75" strokeWidth={2} aria-hidden="true" />
                )}
              </button>
            </div>
            {fieldErrors.nouveauMotDePasse ? (
              <p
                id="reset-password-error"
                role="alert"
                className="mt-1.5 text-agro-meta font-medium text-red-600"
              >
                {fieldErrors.nouveauMotDePasse}
              </p>
            ) : (
              <p
                id="reset-password-hint"
                className={`mt-1.5 text-agro-caption ${
                  passwordOk ? 'font-medium text-[#15803D]' : 'text-slate-500'
                }`}
              >
                <span className="tabular-nums">{passwordLength}</span> / 128 caractères
                {passwordOk ? ' · Longueur valide' : ' (minimum 8 requis)'}
              </p>
            )}
          </div>

          <div>
            <FieldLabel
              htmlFor="reset-password-confirm"
              required
              labelClassName="text-agro-ui font-semibold text-slate-800"
            >
              Confirmer le nouveau mot de passe
            </FieldLabel>
            <div
              className={`flex h-12 items-center rounded-xl border bg-white px-3.5 transition-colors duration-150 focus-within:ring-2 focus-within:ring-[#15803D]/20 ${
                fieldErrors.confirmationMotDePasse
                  ? 'border-red-500 focus-within:border-red-600'
                  : 'border-[#CBD8CE] hover:border-[#A8BFAF] focus-within:border-[#15803D]'
              }`}
            >
              <ShieldCheck
                className="mr-3 h-4.75 w-4.75 shrink-0 text-[#15803D]"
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
                className="w-full min-w-0 bg-transparent text-agro-body text-slate-900 placeholder:text-slate-400 focus:outline-none"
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
                className="ml-2 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-[#F0FDF4] hover:text-[#15803D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
              >
                {showConfirm ? (
                  <Eye className="h-4.75 w-4.75" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <EyeOff className="h-4.75 w-4.75" strokeWidth={2} aria-hidden="true" />
                )}
              </button>
            </div>
            {fieldErrors.confirmationMotDePasse ? (
              <p
                id="reset-confirm-error"
                role="alert"
                className="mt-1.5 text-agro-meta font-medium text-red-600"
              >
                {fieldErrors.confirmationMotDePasse}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[11px] bg-[#008A2A] px-5 text-agro-body font-bold text-white transition-colors duration-150 hover:bg-[#007323] active:bg-[#005E1C] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] focus-visible:ring-offset-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4.75 w-4.75 animate-spin" aria-hidden="true" />
                <span>Mise à jour en cours...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-4.75 w-4.75" strokeWidth={2.1} aria-hidden="true" />
                <span>Enregistrer le nouveau mot de passe</span>
              </>
            )}
          </button>
        </form>
      ) : (
        <div className="mt-6 space-y-5">
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-agro-ui leading-relaxed text-[#14532D]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
            <span>
              Votre mot de passe a été modifié avec succès. Aucune session
              n&apos;a été ouverte automatiquement.
            </span>
          </div>

          <Link
            to="/login"
            className="flex h-12 w-full items-center justify-center gap-2.5 rounded-[11px] bg-[#008A2A] px-5 text-agro-body font-bold text-white transition-colors duration-150 hover:bg-[#007323] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] focus-visible:ring-offset-2"
          >
            <span>Se connecter</span>
          </Link>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 border-t border-[#E2EAE4] pt-5 text-agro-ui sm:flex-row sm:items-center sm:justify-between">
        <Link
          to="/forgot-password"
          className="inline-flex items-center gap-1.5 rounded-sm font-semibold text-slate-700 hover:text-agro-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Demander un autre code
        </Link>

        <Link
          to="/login"
          className="rounded-sm font-semibold text-[#15803D] underline-offset-4 hover:text-agro-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
        >
          Retour à la connexion
        </Link>
      </div>
    </AuthLayout>
  );
}
