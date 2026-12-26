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

  // Routes documentées pour l'équipe backend (non présentes dans le backend local actuel)
  requestPasswordReset(payload) {
    return apiRequest(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Transmission volontaire du jeton dans le corps POST (jamais en paramètre GET d'URL)
  verifyResetToken(payload) {
    return apiRequest(API_ENDPOINTS.AUTH.VERIFY_RESET_TOKEN, {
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
};

export const authService = authApi;
