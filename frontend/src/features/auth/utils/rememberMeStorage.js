/**
 * Préférence de confort côté navigateur permettant de préremplir uniquement
 * l'adresse e-mail lorsque l'utilisateur coche « Se souvenir de moi ».
 *
 * IMPORTANT : localStorage n'est PAS un stockage sécurisé (toute script
 * exécuté sur la même origine peut le lire). C'est pourquoi :
 * - seul un e-mail valide est éventuellement enregistré ;
 * - les mots de passe ne sont JAMAIS enregistrés ;
 * - les numéros de téléphone ne sont JAMAIS enregistrés.
 */
export const REMEMBERED_EMAIL_KEY = 'agro_remembered_email';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getDefaultStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function normalizeRememberedEmail(value) {
  if (typeof value !== 'string') {
    return '';
  }
  const normalized = value.trim().toLowerCase();
  if (!normalized || normalized.length > 150) {
    return '';
  }
  return EMAIL_PATTERN.test(normalized) ? normalized : '';
}

export function isValidEmailIdentifier(value) {
  return normalizeRememberedEmail(value).length > 0;
}

export function loadRememberedEmail(storage = getDefaultStorage()) {
  if (!storage) {
    return '';
  }
  try {
    const raw = storage.getItem(REMEMBERED_EMAIL_KEY);
    const email = normalizeRememberedEmail(raw);
    if (raw && !email) {
      // Nettoie toute valeur invalide ou non conforme (ex. téléphone saisi manuellement)
      storage.removeItem(REMEMBERED_EMAIL_KEY);
    }
    return email;
  } catch {
    return '';
  }
}

export function saveRememberedEmail(identifier, storage = getDefaultStorage()) {
  if (!storage) {
    return false;
  }
  const email = normalizeRememberedEmail(identifier);
  try {
    if (!email) {
      storage.removeItem(REMEMBERED_EMAIL_KEY);
      return false;
    }
    storage.setItem(REMEMBERED_EMAIL_KEY, email);
    return true;
  } catch {
    return false;
  }
}

export function clearRememberedEmail(storage = getDefaultStorage()) {
  if (!storage) {
    return;
  }
  try {
    storage.removeItem(REMEMBERED_EMAIL_KEY);
  } catch {
    // Stockage indisponible (navigation privée stricte, quota, etc.)
  }
}

export function syncRememberedEmail({
  remember,
  identifier,
  storage = getDefaultStorage(),
}) {
  if (!remember) {
    clearRememberedEmail(storage);
    return false;
  }
  return saveRememberedEmail(identifier, storage);
}
