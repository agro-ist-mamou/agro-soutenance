/**
 * Référentiel officiel des 5 types de profils métier AGRO (Lot 2 — contrat d'API §9.1 et §9.3).
 *
 * Ces types sont prédéfinis par le système et immuables :
 * - Aucun autre type ne doit être créé ou accepté côté Frontend.
 * - Le rôle de compte (`user.role` : USER | ADMIN) est distinct des profils métier.
 * - ATTENTION (§9.1 vs §9.6) : `GET /auth/me` ne retourne que les profils `ACTIF`.
 *   La visibilité et l'unicité des profils `INACTIF` dépendent d'une confirmation Backend.
 */

export const PROFILE_TYPE = Object.freeze({
  AGRICULTEUR: 'AGRICULTEUR',
  PROPRIETAIRE: 'PROPRIETAIRE',
  COOPERATIVE: 'COOPERATIVE',
  FOURNISSEUR: 'FOURNISSEUR',
  ONG: 'ONG',
});

export const PROFILE_ERROR_MESSAGES = Object.freeze({
  NOT_FOUND: 'Profil introuvable',
  CONFLICT: 'Vous avez déjà un profil de ce type.',
});

export const PROFILE_TYPE_ORDER = Object.freeze([
  PROFILE_TYPE.AGRICULTEUR,
  PROFILE_TYPE.PROPRIETAIRE,
  PROFILE_TYPE.COOPERATIVE,
  PROFILE_TYPE.FOURNISSEUR,
  PROFILE_TYPE.ONG,
]);

export const PROFILE_TYPES = Object.freeze({
  [PROFILE_TYPE.AGRICULTEUR]: Object.freeze({
    id: PROFILE_TYPE.AGRICULTEUR,
    label: 'Agriculteur',
    description:
      'Cultivez, gérez vos activités et trouvez les équipements dont vous avez besoin.',
    requiresOrganisation: false,
    detailFields: Object.freeze([
      Object.freeze({
        name: 'typeCultures',
        label: 'Type de cultures',
        kind: 'text',
        maxLength: 200,
        required: false,
      }),
      Object.freeze({
        name: 'tailleExploitation',
        label: "Taille de l'exploitation (ha)",
        kind: 'decimal',
        minExclusive: 0,
        max: 99999999.99,
        maxDecimals: 2,
        required: false,
      }),
      Object.freeze({
        name: 'pratiquesActuelles',
        label: 'Pratiques culturales actuelles',
        kind: 'textarea',
        required: false,
      }),
      Object.freeze({
        name: 'typeEquipementsRecherches',
        label: 'Équipements recherchés',
        kind: 'text',
        maxLength: 200,
        required: false,
      }),
      Object.freeze({
        name: 'typeSol',
        label: 'Type de sol',
        kind: 'text',
        maxLength: 150,
        required: false,
      }),
    ]),
  }),

  [PROFILE_TYPE.PROPRIETAIRE]: Object.freeze({
    id: PROFILE_TYPE.PROPRIETAIRE,
    label: 'Propriétaire',
    description:
      'Proposez vos engins agricoles à la location et suivez vos réservations.',
    requiresOrganisation: false,
    detailFields: Object.freeze([
      Object.freeze({
        name: 'typeEnginsPossedes',
        label: "Type d'engins possédés",
        kind: 'text',
        maxLength: 200,
        required: false,
      }),
      Object.freeze({
        name: 'zoneService',
        label: 'Zone de service',
        kind: 'text',
        maxLength: 200,
        required: false,
      }),
      Object.freeze({
        name: 'conditionsLocation',
        label: 'Conditions de location',
        kind: 'textarea',
        required: false,
      }),
    ]),
  }),

  [PROFILE_TYPE.COOPERATIVE]: Object.freeze({
    id: PROFILE_TYPE.COOPERATIVE,
    label: 'Coopérative',
    description:
      'Organisez vos membres et réservez des équipements pour votre groupe.',
    requiresOrganisation: true,
    detailFields: Object.freeze([
      Object.freeze({
        name: 'nombreMembres',
        label: 'Nombre de membres',
        kind: 'integer',
        min: 0,
        max: 2147483647,
        required: false,
      }),
      Object.freeze({
        name: 'culturesPrincipales',
        label: 'Cultures principales',
        kind: 'text',
        maxLength: 200,
        required: false,
      }),
    ]),
  }),

  [PROFILE_TYPE.FOURNISSEUR]: Object.freeze({
    id: PROFILE_TYPE.FOURNISSEUR,
    label: 'Fournisseur',
    description:
      'Présentez et vendez vos semences, engrais et intrants agricoles.',
    requiresOrganisation: true,
    detailFields: Object.freeze([
      Object.freeze({
        name: 'zonesLivraison',
        label: 'Zones de livraison',
        kind: 'text',
        maxLength: 200,
        required: false,
      }),
      Object.freeze({
        name: 'conditionsLivraison',
        label: 'Conditions de livraison',
        kind: 'textarea',
        required: false,
      }),
      Object.freeze({
        name: 'typeProduitsVendus',
        label: 'Types de produits vendus',
        kind: 'text',
        maxLength: 200,
        required: false,
      }),
    ]),
  }),

  [PROFILE_TYPE.ONG]: Object.freeze({
    id: PROFILE_TYPE.ONG,
    label: 'ONG',
    description:
      'Accompagnez les communautés rurales et gérez vos projets agricoles.',
    requiresOrganisation: true,
    detailFields: Object.freeze([
      Object.freeze({
        name: 'typeProjets',
        label: 'Types de projets',
        kind: 'text',
        maxLength: 200,
        required: false,
      }),
      Object.freeze({
        name: 'zonesIntervention',
        label: "Zones d'intervention",
        kind: 'text',
        maxLength: 200,
        required: false,
      }),
      Object.freeze({
        name: 'objectifsPrincipaux',
        label: 'Objectifs principaux',
        kind: 'textarea',
        required: false,
      }),
    ]),
  }),
});

export const PROFILE_TYPE_LIST = Object.freeze(
  PROFILE_TYPE_ORDER.map((typeId) => PROFILE_TYPES[typeId]),
);

export function isValidProfileType(value) {
  return typeof value === 'string' && Object.hasOwn(PROFILE_TYPES, value);
}

export function getProfileTypeMeta(type) {
  if (!isValidProfileType(type)) {
    return null;
  }
  return PROFILE_TYPES[type];
}

export function requiresOrganisation(type) {
  return Boolean(getProfileTypeMeta(type)?.requiresOrganisation);
}

export const PROFILE_IMAGES = Object.freeze({
  [PROFILE_TYPE.AGRICULTEUR]: '/maquettes/lot2-profils/assets/agriculteur.jpg',
  [PROFILE_TYPE.PROPRIETAIRE]: '/maquettes/lot2-profils/assets/proprietaire.jpg',
  [PROFILE_TYPE.COOPERATIVE]: '/maquettes/lot2-profils/assets/cooperative.jpg',
  [PROFILE_TYPE.FOURNISSEUR]: '/maquettes/lot2-profils/assets/fournisseur.jpg',
  [PROFILE_TYPE.ONG]: '/maquettes/lot2-profils/assets/ong.jpg',
});

export function getProfileImage(type) {
  return PROFILE_IMAGES[type] ?? PROFILE_IMAGES[PROFILE_TYPE.AGRICULTEUR];
}
