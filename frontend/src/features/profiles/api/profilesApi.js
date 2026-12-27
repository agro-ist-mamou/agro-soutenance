import { apiRequest, ApiRequestError } from '../../../services/api/apiClient.js';
import { API_ENDPOINTS } from '../../../services/api/endpoints.js';
import { PROFILE_ERROR_MESSAGES } from '../constants/profileTypes.js';

export const profilesApi = {
  createProfile(payload) {
    return apiRequest(API_ENDPOINTS.PROFILS.CREATE, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getProfileById(id) {
    return apiRequest(API_ENDPOINTS.PROFILS.BY_ID(id), {
      method: 'GET',
    });
  },

  updateProfile(id, payload) {
    return apiRequest(API_ENDPOINTS.PROFILS.BY_ID(id), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};

/**
 * Normalise une erreur renvoyée par les routes `/profils` (contrat §9.4 et §9.5).
 * - Conserve les messages contractuels (404 « Profil introuvable », 409 « Vous avez déjà un profil de ce type. »).
 * - Mappe le tableau `errors` y compris sur les réponses `409` (champ `type`)
 *   et sur les chemins imbriqués (`organisation.*`, `details.*`).
 * - Indique `shouldRefreshUser` pour resynchroniser `GET /auth/me` sur 409 ou 404.
 */
export function parseProfileApiError(error) {
  const fieldErrors = {};
  if (!(error instanceof ApiRequestError)) {
    return {
      statusCode: 0,
      message: 'Une erreur inattendue est survenue.',
      fieldErrors,
      isConflict: false,
      isNotFound: false,
      shouldRefreshUser: false,
    };
  }

  for (const item of error.errors) {
    if (!fieldErrors[item.champ]) {
      fieldErrors[item.champ] = item.message;
    }
  }

  const isNotFound = error.statusCode === 404;
  const isConflict = error.statusCode === 409;

  let message = error.message;
  if (isNotFound && !message) {
    message = PROFILE_ERROR_MESSAGES.NOT_FOUND;
  } else if (isConflict) {
    if (!message) {
      message = fieldErrors.type ?? PROFILE_ERROR_MESSAGES.CONFLICT;
    }
    if (!fieldErrors.type) {
      fieldErrors.type = message;
    }
  }

  return {
    statusCode: error.statusCode,
    message,
    fieldErrors,
    isConflict,
    isNotFound,
    shouldRefreshUser: isConflict || isNotFound,
  };
}

/**
 * Détermine si le bandeau d'erreur global doit être affiché en plus des erreurs de champ.
 * Évite d'afficher deux fois le même message (ex. 409 où `message` === `fieldErrors.type`).
 */
export function shouldShowProfileGlobalError({
  globalError,
  fieldErrors = {},
}) {
  if (typeof globalError !== 'string' || globalError.trim().length === 0) {
    return false;
  }
  const normalizedGlobal = globalError.trim();
  const normalizedTypeError =
    typeof fieldErrors.type === 'string' ? fieldErrors.type.trim() : '';
  if (normalizedTypeError && normalizedGlobal === normalizedTypeError) {
    return false;
  }
  return true;
}

export const profilesService = profilesApi;
