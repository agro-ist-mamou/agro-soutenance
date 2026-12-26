export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    ME: '/auth/me',
    LOGOUT: '/auth/logout',
    FORGOT_PASSWORD: '/auth/forgot-password',
    VERIFY_RESET_TOKEN: '/auth/reset-password/verify',
    RESET_PASSWORD: '/auth/reset-password',
  },
  PROFILS: {
    CREATE: '/profils',
    BY_ID: (id) => `/profils/${encodeURIComponent(String(id))}`,
  },
};
