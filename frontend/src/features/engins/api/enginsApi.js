import { ApiRequestError, apiRequest } from '../../../services/api/apiClient.js';
import { API_ENDPOINTS } from '../../../services/api/endpoints.js';

/**
 * Construit la query string de GET /engins sans paramètres vides.
 * Les filtres géographiques (latitude, longitude, rayonKm) sont envoyés ensemble uniquement.
 */
export function buildEnginsQueryString(params = {}) {
  const search = new URLSearchParams();

  if (params.typeEngin) {
    search.set('typeEngin', String(params.typeEngin));
  }
  if (params.prixMin !== undefined && params.prixMin !== null && params.prixMin !== '') {
    search.set('prixMin', String(params.prixMin));
  }
  if (params.prixMax !== undefined && params.prixMax !== null && params.prixMax !== '') {
    search.set('prixMax', String(params.prixMax));
  }

  const hasGeo =
    params.latitude !== undefined &&
    params.latitude !== null &&
    params.latitude !== '' &&
    params.longitude !== undefined &&
    params.longitude !== null &&
    params.longitude !== '' &&
    params.rayonKm !== undefined &&
    params.rayonKm !== null &&
    params.rayonKm !== '';

  if (hasGeo) {
    search.set('latitude', String(params.latitude));
    search.set('longitude', String(params.longitude));
    search.set('rayonKm', String(params.rayonKm));
  }

  if (params.page !== undefined && params.page !== null && params.page !== '') {
    search.set('page', String(params.page));
  }
  if (params.limite !== undefined && params.limite !== null && params.limite !== '') {
    search.set('limite', String(params.limite));
  }

  const query = search.toString();
  return query ? `?${query}` : '';
}

export const enginsApi = {
  createEngin(payload) {
    return apiRequest(API_ENDPOINTS.ENGINS.CREATE, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  listEngins(params = {}) {
    const query = buildEnginsQueryString(params);
    return apiRequest(`${API_ENDPOINTS.ENGINS.LIST}${query}`, {
      method: 'GET',
    });
  },

  listMyEngins() {
    return apiRequest(API_ENDPOINTS.ENGINS.MES, {
      method: 'GET',
    });
  },

  getEnginById(id) {
    return apiRequest(API_ENDPOINTS.ENGINS.BY_ID(id), {
      method: 'GET',
    });
  },

  updateEngin(id, payload) {
    return apiRequest(API_ENDPOINTS.ENGINS.BY_ID(id), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  retireEngin(id) {
    return apiRequest(API_ENDPOINTS.ENGINS.BY_ID(id), {
      method: 'DELETE',
    });
  },

  createDisponibilite(idEngin, payload) {
    return apiRequest(API_ENDPOINTS.ENGINS.DISPONIBILITES(idEngin), {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateDisponibilite(idEngin, idDispo, payload) {
    return apiRequest(API_ENDPOINTS.ENGINS.DISPONIBILITE_BY_ID(idEngin, idDispo), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteDisponibilite(idEngin, idDispo) {
    return apiRequest(API_ENDPOINTS.ENGINS.DISPONIBILITE_BY_ID(idEngin, idDispo), {
      method: 'DELETE',
    });
  },

  uploadPhoto(idEngin, file) {
    const formData = new FormData();
    formData.append('photo', file);
    return apiRequest(API_ENDPOINTS.ENGINS.PHOTOS(idEngin), {
      method: 'POST',
      body: formData,
    });
  },

  setMainPhoto(idEngin, idPhoto) {
    return apiRequest(API_ENDPOINTS.ENGINS.PHOTO_BY_ID(idEngin, idPhoto), {
      method: 'PATCH',
      body: JSON.stringify({ estPrincipale: true }),
    });
  },

  deletePhoto(idEngin, idPhoto) {
    return apiRequest(API_ENDPOINTS.ENGINS.PHOTO_BY_ID(idEngin, idPhoto), {
      method: 'DELETE',
    });
  },
};

/**
 * Normalise toute erreur API du Lot 4 en préservant les erreurs de champ
 * (y compris les clés imbriquées avec point, ex. "organisation.nom").
 */
export function parseEnginApiError(error) {
  if (!(error instanceof ApiRequestError)) {
    return {
      statusCode: 0,
      message: 'Une erreur inattendue est survenue.',
      fieldErrors: {},
      isNetworkError: false,
      isNotFound: false,
      isForbidden: false,
      isConflict: false,
    };
  }

  const fieldErrors = {};
  for (const item of error.errors) {
    if (item?.champ && item?.message && !fieldErrors[item.champ]) {
      fieldErrors[item.champ] = item.message;
    }
  }

  let message = error.message;
  if (error.statusCode === 404 && !message) {
    message = 'Engin introuvable';
  }
  if (error.statusCode === 429 && !message) {
    message = 'Trop de tentatives, réessayez plus tard.';
  }
  if (error.statusCode >= 500) {
    message = 'Erreur interne du serveur. Veuillez réessayer plus tard.';
  }

  return {
    statusCode: error.statusCode,
    message,
    fieldErrors,
    isNetworkError: error.isNetworkError,
    isNotFound: error.statusCode === 404,
    isForbidden: error.statusCode === 403,
    isConflict: error.statusCode === 409,
  };
}
