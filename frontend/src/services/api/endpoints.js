export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    ME: '/auth/me',
    LOGOUT: '/auth/logout',
    // Routes contractuelles Lot 3a (PDF AGRO_Contrats_API_Lots_3a_3b)
    FORGOT_PASSWORD: '/auth/password/forgot',
    VERIFY_OTP: '/auth/password/verify-otp',
    RESET_PASSWORD: '/auth/password/reset',
    // Routes contractuelles Lot 3b — Authentification Google OAuth 2.0 / PKCE
    GOOGLE_START: '/auth/google/start',
    GOOGLE_PENDING: '/auth/google/pending',
    GOOGLE_COMPLETE: '/auth/google/complete',
  },
  PROFILS: {
    CREATE: '/profils',
    BY_ID: (id) => `/profils/${encodeURIComponent(String(id))}`,
  },
};
