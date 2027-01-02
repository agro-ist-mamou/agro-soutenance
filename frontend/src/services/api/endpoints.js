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
  // Routes contractuelles Lot 4 — Engins agricoles (Étapes A & B)
  ENGINS: {
    LIST: '/engins',
    CREATE: '/engins',
    MES: '/engins/mes',
    BY_ID: (id) => `/engins/${encodeURIComponent(String(id))}`,
    DISPONIBILITES: (id) =>
      `/engins/${encodeURIComponent(String(id))}/disponibilites`,
    DISPONIBILITE_BY_ID: (id, idDispo) =>
      `/engins/${encodeURIComponent(String(id))}/disponibilites/${encodeURIComponent(String(idDispo))}`,
    PHOTOS: (id) => `/engins/${encodeURIComponent(String(id))}/photos`,
    PHOTO_BY_ID: (id, idPhoto) =>
      `/engins/${encodeURIComponent(String(id))}/photos/${encodeURIComponent(String(idPhoto))}`,
  },
};
