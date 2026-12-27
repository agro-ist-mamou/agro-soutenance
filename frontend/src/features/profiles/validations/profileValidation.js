import {
  getProfileTypeMeta,
  isValidProfileType,
} from '../constants/profileTypes.js';

function isBlankString(value) {
  return typeof value === 'string' && value.trim().length === 0;
}

function parseFiniteNumber(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : Number.NaN;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim().replace(',', '.');
    if (trimmed.length === 0) {
      return Number.NaN;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : Number.NaN;
  }
  return Number.NaN;
}

function countDecimals(value) {
  const str = String(value).trim().replace(',', '.');
  const parts = str.split('.');
  return parts.length === 2 ? parts[1].length : 0;
}

function validateCoordinateValue(raw, { min, max, field, label, fieldErrors }) {
  const parsed = parseFiniteNumber(raw);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    fieldErrors[field] = `${label} doit être un nombre entre ${min} et ${max}.`;
    return undefined;
  }
  // Validation à 7 décimales = API uniquement (contrat §9.3) : non bloquante côté Frontend.
  return parsed;
}

function validateOrganisationInput(input, { mode, fieldErrors }) {
  const isPatch = mode === 'patch';
  const hasOwn = (key) =>
    typeof input === 'object' && input !== null && Object.hasOwn(input, key);

  const result = {};

  if (!isPatch || hasOwn('nom')) {
    const rawNom = input?.nom;
    if (rawNom === undefined || rawNom === null || isBlankString(rawNom)) {
      fieldErrors['organisation.nom'] =
        "Le nom de l'organisation est obligatoire.";
    } else if (typeof rawNom !== 'string' || rawNom.trim().length > 200) {
      fieldErrors['organisation.nom'] =
        "Le nom de l'organisation ne doit pas dépasser 200 caractères.";
    } else {
      result.nom = rawNom.trim();
    }
  }

  if (!isPatch || hasOwn('localisation')) {
    const rawLoc = input?.localisation;
    if (rawLoc === undefined || rawLoc === null || isBlankString(rawLoc)) {
      fieldErrors['organisation.localisation'] =
        "La localisation de l'organisation est obligatoire.";
    } else if (typeof rawLoc !== 'string' || rawLoc.trim().length > 200) {
      fieldErrors['organisation.localisation'] =
        "La localisation de l'organisation ne doit pas dépasser 200 caractères.";
    } else {
      result.localisation = rawLoc.trim();
    }
  }

  const latProvided = hasOwn('latitude');
  const lngProvided = hasOwn('longitude');

  if (!isPatch || latProvided || lngProvided) {
    const rawLat = input?.latitude;
    const rawLng = input?.longitude;
    const latEmpty =
      rawLat === undefined || rawLat === null || isBlankString(rawLat);
    const lngEmpty =
      rawLng === undefined || rawLng === null || isBlankString(rawLng);

    if (latEmpty !== lngEmpty) {
      const msg =
        'La latitude et la longitude doivent être renseignées ensemble.';
      fieldErrors['organisation.latitude'] = msg;
      fieldErrors['organisation.longitude'] = msg;
    } else if (latEmpty && lngEmpty) {
      if (isPatch && (latProvided || lngProvided)) {
        result.latitude = null;
        result.longitude = null;
      }
    } else {
      const lat = validateCoordinateValue(rawLat, {
        min: -90,
        max: 90,
        field: 'organisation.latitude',
        label: 'La latitude',
        fieldErrors,
      });
      const lng = validateCoordinateValue(rawLng, {
        min: -180,
        max: 180,
        field: 'organisation.longitude',
        label: 'La longitude',
        fieldErrors,
      });
      if (lat !== undefined && lng !== undefined) {
        result.latitude = lat;
        result.longitude = lng;
      }
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

function validateDetailsInput(meta, input, { mode, fieldErrors }) {
  if (typeof input !== 'object' || input === null) {
    return undefined;
  }

  const isPatch = mode === 'patch';
  const result = {};

  for (const field of meta.detailFields) {
    if (!Object.hasOwn(input, field.name)) {
      continue;
    }

    const raw = input[field.name];
    const errorKey = `details.${field.name}`;
    const isEmpty = raw === undefined || raw === null || isBlankString(raw);

    if (isEmpty) {
      if (isPatch) {
        result[field.name] = null;
      }
      continue;
    }

    if (field.kind === 'text' || field.kind === 'textarea') {
      if (typeof raw !== 'string') {
        fieldErrors[errorKey] = `${field.label} doit être un texte valide.`;
        continue;
      }
      const trimmed = raw.trim();
      if (field.maxLength && trimmed.length > field.maxLength) {
        fieldErrors[errorKey] =
          `${field.label} ne doit pas dépasser ${field.maxLength} caractères.`;
        continue;
      }
      result[field.name] = trimmed;
      continue;
    }

    if (field.kind === 'decimal') {
      const parsed = parseFiniteNumber(raw);
      if (
        !Number.isFinite(parsed) ||
        parsed <= field.minExclusive ||
        parsed > field.max
      ) {
        fieldErrors[errorKey] =
          `${field.label} doit être supérieur à ${field.minExclusive} et inférieur ou égal à ${field.max}.`;
        continue;
      }
      if (countDecimals(raw) > field.maxDecimals) {
        fieldErrors[errorKey] =
          `${field.label} accepte au maximum ${field.maxDecimals} décimales.`;
        continue;
      }
      result[field.name] = parsed;
      continue;
    }

    if (field.kind === 'integer') {
      const parsed = parseFiniteNumber(raw);
      if (
        !Number.isFinite(parsed) ||
        !Number.isInteger(parsed) ||
        parsed < field.min ||
        parsed > field.max
      ) {
        fieldErrors[errorKey] =
          `${field.label} doit être un entier entre ${field.min} et ${field.max}.`;
        continue;
      }
      result[field.name] = parsed;
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

/**
 * Valide et construit le corps de `POST /profils` (contrat §9.3 et §9.4).
 */
export function validateCreateProfileInput(input) {
  const fieldErrors = {};
  const type = input?.type;

  if (!isValidProfileType(type)) {
    fieldErrors.type = 'Veuillez sélectionner un type de profil valide.';
    return { fieldErrors };
  }

  const meta = getProfileTypeMeta(type);
  const payload = { type };

  if (meta.requiresOrganisation) {
    const organisation = validateOrganisationInput(input?.organisation, {
      mode: 'post',
      fieldErrors,
    });
    if (organisation) {
      payload.organisation = organisation;
    }
  }

  const details = validateDetailsInput(meta, input?.details, {
    mode: 'post',
    fieldErrors,
  });
  if (details) {
    payload.details = details;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return { payload, fieldErrors };
}

/**
 * Valide et construit le corps de `PATCH /profils/:id` (contrat §9.3 et §9.4).
 * - Propriété absente : inchangée (non envoyée).
 * - `null` ou chaîne vide/espaces sur champ facultatif : envoyé à `null` (effacé).
 * - `null` ou chaîne vide/espaces sur champ obligatoire (`organisation.nom`, `organisation.localisation`) : erreur.
 * - `latitude` et `longitude` toujours envoyées ensemble (deux nombres ou deux `null`).
 */
export function validateUpdateProfileInput(type, input) {
  const fieldErrors = {};

  if (!isValidProfileType(type)) {
    fieldErrors.type = 'Type de profil invalide.';
    return { fieldErrors };
  }

  const meta = getProfileTypeMeta(type);
  const payload = {};

  if (meta.requiresOrganisation && input && Object.hasOwn(input, 'organisation')) {
    const organisation = validateOrganisationInput(input.organisation, {
      mode: 'patch',
      fieldErrors,
    });
    if (organisation) {
      payload.organisation = organisation;
    }
  }

  if (input && Object.hasOwn(input, 'details')) {
    const details = validateDetailsInput(meta, input.details, {
      mode: 'patch',
      fieldErrors,
    });
    if (details) {
      payload.details = details;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return { payload, fieldErrors };
}
