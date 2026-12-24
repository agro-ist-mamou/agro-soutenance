import { API_BASE_URL } from '../../config/env.js';

export class ApiRequestError extends Error {
  constructor({
    statusCode,
    message,
    errors = [],
    isNetworkError = false,
    forbiddenReason,
  }) {
    super(message);
    this.name = 'ApiRequestError';
    this.statusCode = statusCode;
    this.errors = errors;
    this.isNetworkError = Boolean(isNetworkError);
    this.forbiddenReason = forbiddenReason;
  }
}

/**
 * Taxonomie 403 fondée exclusivement sur les messages contractuels du Lot 1.
 * Les cas futurs (permission insuffisante, accès interdit à une ressource)
 * seront ajoutés lorsque le backend NestJS exposera son contrat définitif.
 */
export function detectForbiddenReason(message) {
  if (message === 'Ce compte est suspendu') {
    return 'suspended';
  }
  if (message === 'Ce compte est banni') {
    return 'banned';
  }
  if (message === 'Origine non autorisée') {
    return 'origin';
  }
  return undefined;
}

/**
 * Détermine si une erreur HTTP doit effacer la session utilisateur en mémoire.
 * - 401 (session expirée / absente / invalide) : oui
 * - 403 compte suspendu ou banni : oui
 * - 403 origine non autorisée : NON (ne déconnecte pas l'utilisateur)
 * - Tout autre 403 futur (permission / ressource) : NON
 * - Erreur réseau / 5xx : NON
 */
export function shouldClearSessionOnAuthError(error) {
  if (!(error instanceof ApiRequestError)) {
    return false;
  }
  if (error.statusCode === 401) {
    return true;
  }
  if (error.statusCode === 403) {
    return (
      error.forbiddenReason === 'suspended' ||
      error.forbiddenReason === 'banned'
    );
  }
  return false;
}

function isApiErrorBody(value) {
  return typeof value === 'object' && value !== null;
}

export async function apiRequest(path, options = {}) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiRequestError({
      statusCode: 0,
      message:
        'Impossible de contacter le serveur. Vérifiez votre connexion ou la configuration CORS.',
      isNetworkError: true,
    });
  }

  if (response.status === 204) {
    return undefined;
  }

  const contentType = response.headers.get('content-type') ?? '';
  let parsedBody = null;

  if (contentType.includes('application/json')) {
    try {
      parsedBody = await response.json();
    } catch {
      parsedBody = null;
    }
  }

  if (!response.ok) {
    const body = isApiErrorBody(parsedBody) ? parsedBody : {};
    const statusCode =
      typeof body.statusCode === 'number' ? body.statusCode : response.status;

    let message =
      typeof body.message === 'string' && body.message.trim().length > 0
        ? body.message
        : 'Une erreur est survenue.';

    if (statusCode >= 500) {
      message = 'Erreur interne du serveur. Veuillez réessayer plus tard.';
    } else if (statusCode === 429 && typeof body.message !== 'string') {
      message = 'Trop de tentatives, réessayez plus tard.';
    } else if (statusCode === 404) {
      message =
        "Service d'authentification introuvable sur le serveur backend.";
    }

    const errors = Array.isArray(body.errors)
      ? body.errors.filter(
          (item) =>
            typeof item === 'object' &&
            item !== null &&
            typeof item.champ === 'string' &&
            typeof item.message === 'string',
        )
      : [];

    throw new ApiRequestError({
      statusCode,
      message,
      errors,
      forbiddenReason:
        statusCode === 403 ? detectForbiddenReason(message) : undefined,
    });
  }

  return parsedBody;
}
