import {
  getProfileTypeMeta,
  isValidProfileType,
} from '../constants/profileTypes.js';

function normalizeStringForForm(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value);
}

/**
 * Construit les valeurs initiales du formulaire depuis un profil serveur (`GET /profils/:id`).
 */
export function buildProfileFormValues(type, serverProfile = null) {
  const meta = getProfileTypeMeta(type);
  const organisation = meta?.requiresOrganisation
    ? {
        nom: normalizeStringForForm(serverProfile?.organisation?.nom),
        localisation: normalizeStringForForm(
          serverProfile?.organisation?.localisation,
        ),
        latitude: normalizeStringForForm(serverProfile?.organisation?.latitude),
        longitude: normalizeStringForForm(
          serverProfile?.organisation?.longitude,
        ),
      }
    : undefined;

  const details = {};
  for (const field of meta?.detailFields ?? []) {
    details[field.name] = normalizeStringForForm(
      serverProfile?.details?.[field.name],
    );
  }

  return { organisation, details };
}

/**
 * Construit un brouillon PATCH minimal (§9.4) en ne retenant QUE les propriétés modifiées
 * par rapport à l'objet serveur initial.
 * - Propriété inchangée : omise (non envoyée).
 * - Coordonnées GPS modifiées : toujours envoyées en paire (latitude + longitude).
 */
export function buildProfilePatchDraft(type, serverProfile, formValues) {
  if (!isValidProfileType(type)) {
    return {};
  }

  const meta = getProfileTypeMeta(type);
  const initialValues = buildProfileFormValues(type, serverProfile);
  const draft = {};

  if (meta.requiresOrganisation) {
    const orgDraft = {};
    const initialOrg = initialValues.organisation ?? {};
    const nextOrg = formValues?.organisation ?? {};

    for (const key of ['nom', 'localisation']) {
      const before = normalizeStringForForm(initialOrg[key]).trim();
      const after = normalizeStringForForm(nextOrg[key]).trim();
      if (before !== after) {
        orgDraft[key] = nextOrg[key] ?? '';
      }
    }

    const latBefore = normalizeStringForForm(initialOrg.latitude).trim();
    const lngBefore = normalizeStringForForm(initialOrg.longitude).trim();
    const latAfter = normalizeStringForForm(nextOrg.latitude).trim();
    const lngAfter = normalizeStringForForm(nextOrg.longitude).trim();

    if (latBefore !== latAfter || lngBefore !== lngAfter) {
      orgDraft.latitude = nextOrg.latitude ?? '';
      orgDraft.longitude = nextOrg.longitude ?? '';
    }

    if (Object.keys(orgDraft).length > 0) {
      draft.organisation = orgDraft;
    }
  }

  const detailsDraft = {};
  const initialDetails = initialValues.details ?? {};
  const nextDetails = formValues?.details ?? {};

  for (const field of meta.detailFields) {
    const before = normalizeStringForForm(initialDetails[field.name]).trim();
    const after = normalizeStringForForm(nextDetails[field.name]).trim();
    if (before !== after) {
      detailsDraft[field.name] = nextDetails[field.name] ?? '';
    }
  }

  if (Object.keys(detailsDraft).length > 0) {
    draft.details = detailsDraft;
  }

  return draft;
}
