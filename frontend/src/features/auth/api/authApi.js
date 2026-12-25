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
};

export const authService = authApi;
