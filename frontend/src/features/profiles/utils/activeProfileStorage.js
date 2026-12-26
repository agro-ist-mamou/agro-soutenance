import { PROFILE_TYPE_LIST } from '../constants/profileTypes.js';

export const ACTIVE_PROFILE_STORAGE_KEY = 'agro.activeProfile';

function getDefaultSessionStorage() {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function isPositiveInteger(value) {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

/**
 * Supprime l'entrée du profil de travail en sessionStorage.
 * Échoue silencieusement si sessionStorage est indisponible ou bloqué.
 */
export function clearActiveProfile(storage = getDefaultSessionStorage()) {
  if (!storage) {
    return;
  }
  try {
    storage.removeItem(ACTIVE_PROFILE_STORAGE_KEY);
  } catch {
    // Stockage bloqué : aucun impact sur la session d'authentification
  }
}

/**
 * Lit le profileId stocké en sessionStorage UNIQUEMENT s'il appartient à `expectedUserId`.
 * Si l'entrée est corrompue ou appartient à un autre compte, elle est immédiatement supprimée.
 */
export function loadStoredActiveProfile(
  expectedUserId,
  storage = getDefaultSessionStorage(),
) {
  if (!storage || !isPositiveInteger(expectedUserId)) {
    return null;
  }

  let raw;
  try {
    raw = storage.getItem(ACTIVE_PROFILE_STORAGE_KEY);
  } catch {
    return null;
  }

  if (!raw) {
    return null;
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    clearActiveProfile(storage);
    return null;
  }

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !isPositiveInteger(parsed.userId) ||
    !isPositiveInteger(parsed.profileId)
  ) {
    clearActiveProfile(storage);
    return null;
  }

  // Sécurité changement de compte : ne jamais restaurer le profil d'un autre utilisateur
  if (parsed.userId !== expectedUserId) {
    clearActiveProfile(storage);
    return null;
  }

  return parsed.profileId;
}

/**
 * Enregistre le couple { userId, profileId } dans sessionStorage (jamais localStorage).
 */
export function saveActiveProfile(
  { userId, profileId },
  storage = getDefaultSessionStorage(),
) {
  if (!storage || !isPositiveInteger(userId) || !isPositiveInteger(profileId)) {
    return false;
  }
  try {
    storage.setItem(
      ACTIVE_PROFILE_STORAGE_KEY,
      JSON.stringify({ userId, profileId }),
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Normalise un tableau de profils issus de `user.profils` (résumés actifs).
 */
export function normalizeActiveProfiles(profiles) {
  if (!Array.isArray(profiles)) {
    return [];
  }
  return profiles.filter(
    (profile) =>
      typeof profile === 'object' &&
      profile !== null &&
      isPositiveInteger(profile.id) &&
      typeof profile.type === 'string',
  );
}

/**
 * Retrouve l'objet profil actif dans `user.profils`.
 */
export function findActiveProfile(profiles, activeProfileId) {
  if (!isPositiveInteger(activeProfileId)) {
    return null;
  }
  return (
    normalizeActiveProfiles(profiles).find(
      (profile) => profile.id === activeProfileId,
    ) ?? null
  );
}

/**
 * Retourne les types prédéfinis absents de `user.profils`.
 * ATTENTION : `user.profils` ne contient que les profils `ACTIF`.
 * La prise en compte éventuelle des profils `INACTIF` dépend d'une confirmation Backend.
 */
export function getAvailableProfileTypes(profiles) {
  const ownedTypes = new Set(
    normalizeActiveProfiles(profiles).map((profile) => profile.type),
  );
  return PROFILE_TYPE_LIST.filter((meta) => !ownedTypes.has(meta.id));
}

/**
 * Réconcilie le profil de travail actif selon les règles officielles AGRO :
 * - 0 profil actif : null (statut d'utilisateur simple, accès non bloqué).
 * - 1 profil actif : sélection automatique sans écran de choix.
 * - > 1 profils actifs : conserve un profil valide déjà sélectionné pour ce même userId,
 *   sinon null (le choix pourra être proposé sans bloquer l'accès au compte général).
 */
export function reconcileActiveProfile({
  userId,
  profiles,
  preferredProfileId,
  storage = getDefaultSessionStorage(),
}) {
  const validProfiles = normalizeActiveProfiles(profiles);

  if (!isPositiveInteger(userId) || validProfiles.length === 0) {
    clearActiveProfile(storage);
    return null;
  }

  if (validProfiles.length === 1) {
    const onlyId = validProfiles[0].id;
    saveActiveProfile({ userId, profileId: onlyId }, storage);
    return onlyId;
  }

  const candidateId = isPositiveInteger(preferredProfileId)
    ? preferredProfileId
    : loadStoredActiveProfile(userId, storage);

  const matched = findActiveProfile(validProfiles, candidateId);
  if (matched) {
    saveActiveProfile({ userId, profileId: matched.id }, storage);
    return matched.id;
  }

  clearActiveProfile(storage);
  return null;
}
