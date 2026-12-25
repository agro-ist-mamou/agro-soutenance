export { authApi, authService } from './api/authApi.js';
export { useAuth } from './hooks/useAuth.js';
export { AccountPage } from './pages/AccountPage.jsx';
export { LoginPage } from './pages/LoginPage.jsx';
export { RegisterPage } from './pages/RegisterPage.jsx';
export {
  buildPhoneWithDialCode,
  mapServerFieldErrors,
  resolveSupportedLanguage,
  stripOuterSpaces,
  validateLoginForm,
  validateRegisterForm,
} from './validations/authValidation.js';
