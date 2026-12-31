export { authApi, authService } from './api/authApi.js';
export { useAuth } from './hooks/useAuth.js';
export { AccountPage } from './pages/AccountPage.jsx';
export { ForgotPasswordPage } from './pages/ForgotPasswordPage.jsx';
export { GoogleCompletePage } from './pages/GoogleCompletePage.jsx';
export { LoginPage } from './pages/LoginPage.jsx';
export { RegisterPage } from './pages/RegisterPage.jsx';
export { ResetPasswordPage } from './pages/ResetPasswordPage.jsx';
export {
  clearRememberedEmail,
  isValidEmailIdentifier,
  loadRememberedEmail,
  normalizeRememberedEmail,
  REMEMBERED_EMAIL_KEY,
  saveRememberedEmail,
  syncRememberedEmail,
} from './utils/rememberMeStorage.js';
export {
  buildPhoneWithDialCode,
  isValidRecoveryIdentifier,
  mapServerFieldErrors,
  normalizeRecoveryIdentifier,
  resolveSupportedLanguage,
  stripOuterSpaces,
  validateForgotPasswordForm,
  validateGoogleCompleteForm,
  validateLoginForm,
  validateRegisterForm,
  validateResetPasswordForm,
  validateVerifyOtpForm,
} from './validations/authValidation.js';
