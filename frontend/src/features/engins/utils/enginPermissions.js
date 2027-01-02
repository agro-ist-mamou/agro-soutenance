import { ENGIN_STATUT } from '../constants/enginConstants.js';

/**
 * Vérifie si l'utilisateur dispose d'un profil actif PROPRIETAIRE.
 * Le contrat Lot 4 exige un profil PROPRIETAIRE actif pour publier et gérer des engins.
 */
export function hasActiveProprietaireProfile(profiles) {
  if (!Array.isArray(profiles)) {
    return false;
  }
  return profiles.some(
    (profile) =>
      profile?.type === 'PROPRIETAIRE' &&
      (profile?.statut === undefined || profile?.statut === 'ACTIF'),
  );
}

/**
 * Détermine si l'utilisateur connecté est le propriétaire de l'engin.
 * - Sur GET /engins/:id, POST /engins, PATCH /engins/:id : engin.proprietaire.id === user.id
 * - Sur GET /engins/mes : peut aussi être vérifié via engin.proprietaireId ou la présence de coordonnées.
 */
export function isEnginOwner(engin, user) {
  if (!engin || !user || user.id === undefined || user.id === null) {
    return false;
  }
  const ownerId = engin?.proprietaire?.id ?? engin?.proprietaireId;
  if (ownerId === undefined || ownerId === null) {
    return false;
  }
  return String(ownerId) === String(user.id);
}

export function isEnginRetired(engin) {
  return engin?.statut === ENGIN_STATUT.RETIRE;
}

export function isEnginRented(engin) {
  return engin?.statut === ENGIN_STATUT.EN_LOCATION;
}

/**
 * Un engin est modifiable uniquement par son propriétaire tant qu'il n'est pas retiré.
 */
export function canEditEngin(engin, user) {
  return isEnginOwner(engin, user) && !isEnginRetired(engin);
}

/**
 * Le propriétaire ne peut pas modifier le statut d'un engin EN_LOCATION ni RETIRE.
 */
export function canChangeEnginStatus(engin, user) {
  return (
    canEditEngin(engin, user) &&
    engin?.statut !== ENGIN_STATUT.EN_LOCATION
  );
}

/**
 * Un engin ne peut être retiré (suppression logique) que par son propriétaire s'il n'est pas déjà retiré.
 */
export function canRetireEngin(engin, user) {
  return isEnginOwner(engin, user) && !isEnginRetired(engin);
}

/**
 * Gestion des disponibilités et des photos réservée au propriétaire tant que l'engin n'est pas retiré.
 */
export function canManageEnginAssets(engin, user) {
  return isEnginOwner(engin, user) && !isEnginRetired(engin);
}
