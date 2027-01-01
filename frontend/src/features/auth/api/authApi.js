import { API_BASE_URL } from '@/config/env.js';
import { apiRequest } from '@/services/api/apiClient.js';
import { API_ENDPOINTS } from '@/services/api/endpoints.js';

export const authApi = {
  register(payload) {
    return apiRequest(API_ENDPOINTS.AUTH.REGISTER, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload) {
    return apiRequest(API_ENDPOINTS.AUTH.LOGIN, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getMe() {
    return apiRequest(API_ENDPOINTS.AUTH.ME, {
      method: 'GET',
    });
  },

  logout() {
    return apiRequest(API_ENDPOINTS.AUTH.LOGOUT, {
      method: 'POST',
    });
  },

  // Lot 3a — Récupération du mot de passe (OTP géré exclusivement par le backend)
  requestPasswordReset(payload) {
    return apiRequest(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  verifyResetOtp(payload) {
    return apiRequest(API_ENDPOINTS.AUTH.VERIFY_OTP, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  confirmPasswordReset(payload) {
    return apiRequest(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Lot 3b — Authentification Google OAuth 2.0 / OIDC + PKCE (backend)
  getGoogleStartUrl({ action } = {}) {
    const base = `${API_BASE_URL}${API_ENDPOINTS.AUTH.GOOGLE_START}`;
    if (action === 'link') {
      return `${base}?action=link`;
    }
    return base;
  },

  getGooglePending() {
    return apiRequest(API_ENDPOINTS.AUTH.GOOGLE_PENDING, {
      method: 'GET',
    });
  },

  completeGoogleSignup(payload) {
    return apiRequest(API_ENDPOINTS.AUTH.GOOGLE_COMPLETE, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export const authService = authApi;
