import {
  ENGIN_LIMITS,
  ENGIN_STATUT,
  addDaysIso,
  getCurrentYear,
  isValidEnginType,
  isValidOwnerStatut,
  todayUtcIso,
} from '../constants/enginConstants.js';

function isBlank(value) {
  return (
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim().length === 0)
  );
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
  const normalized = String(value).trim().replace(',', '.');
  if (!normalized.includes('.')) {
    return 0;
  }
  return normalized.split('.')[1].length;
}

function isIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Initialise les valeurs contrôlées du formulaire engin à partir d'une fiche existante.
 */
export function buildEnginFormValues(engin = null) {
  return {
    typeEngin: engin?.typeEngin ?? '',
    prixJournalier:
      engin?.prixJournalier !== undefined && engin?.prixJournalier !== null
        ? String(engin.prixJournalier)
        : '',
    localisation: engin?.localisation ?? '',
    modele: engin?.modele ?? '',
    description: engin?.description ?? '',
    latitude:
      engin?.latitude !== undefined && engin?.latitude !== null
        ? String(engin.latitude)
        : '',
    longitude:
      engin?.longitude !== undefined && engin?.longitude !== null
        ? String(engin.longitude)
        : '',
    anneeFabrication:
      engin?.anneeFabrication !== undefined && engin?.anneeFabrication !== null
        ? String(engin.anneeFabrication)
        : '',
    rayonInterventionKm:
      engin?.rayonInterventionKm !== undefined &&
      engin?.rayonInterventionKm !== null
        ? String(engin.rayonInterventionKm)
        : '',
    statut: engin?.statut ?? ENGIN_STATUT.DISPONIBLE,
  };
}

function normalizeComparableText(value) {
  if (value === undefined || value === null) {
    return '';
  }
  return String(value).trim();
}

function normalizeComparableNumber(value) {
  if (isBlank(value)) {
    return '';
  }
  const parsed = parseFiniteNumber(value);
  return Number.isFinite(parsed) ? String(parsed) : String(value).trim();
}

/**
 * Calcule le diff minimal pour PATCH /engins/:id :
 * - Champ inchangé : absent du draft.
 * - Champ facultatif vidé : envoyé comme '' (converti en null par validateEnginUpdateInput).
 * - Champ obligatoire vidé : envoyé pour déclencher une erreur explicite (jamais null).
 */
export function buildEnginPatchDraft(initialEngin, formValues) {
  const draft = {};
  if (!initialEngin || !formValues) {
    return draft;
  }

  if (normalizeComparableText(formValues.typeEngin) !== normalizeComparableText(initialEngin.typeEngin)) {
    draft.typeEngin = formValues.typeEngin;
  }

  if (
    normalizeComparableNumber(formValues.prixJournalier) !==
    normalizeComparableNumber(initialEngin.prixJournalier)
  ) {
    draft.prixJournalier = formValues.prixJournalier;
  }

  if (
    normalizeComparableText(formValues.localisation) !==
    normalizeComparableText(initialEngin.localisation)
  ) {
    draft.localisation = formValues.localisation;
  }

  if (
    normalizeComparableText(formValues.modele) !==
    normalizeComparableText(initialEngin.modele)
  ) {
    draft.modele = formValues.modele;
  }

  if (
    normalizeComparableText(formValues.description) !==
    normalizeComparableText(initialEngin.description)
  ) {
    draft.description = formValues.description;
  }

  const latChanged =
    normalizeComparableNumber(formValues.latitude) !==
    normalizeComparableNumber(initialEngin.latitude);
  const lngChanged =
    normalizeComparableNumber(formValues.longitude) !==
    normalizeComparableNumber(initialEngin.longitude);
  if (latChanged || lngChanged) {
    draft.latitude = formValues.latitude;
    draft.longitude = formValues.longitude;
  }

  if (
    normalizeComparableNumber(formValues.anneeFabrication) !==
    normalizeComparableNumber(initialEngin.anneeFabrication)
  ) {
    draft.anneeFabrication = formValues.anneeFabrication;
  }

  if (
    normalizeComparableNumber(formValues.rayonInterventionKm) !==
    normalizeComparableNumber(initialEngin.rayonInterventionKm)
  ) {
    draft.rayonInterventionKm = formValues.rayonInterventionKm;
  }

  if (
    initialEngin.statut !== ENGIN_STATUT.EN_LOCATION &&
    initialEngin.statut !== ENGIN_STATUT.RETIRE &&
    formValues.statut &&
    formValues.statut !== initialEngin.statut
  ) {
    draft.statut = formValues.statut;
  }

  return draft;
}

function validateCoordinatePair(rawLat, rawLng, { isPatch, fieldErrors }) {
  const latEmpty = isBlank(rawLat);
  const lngEmpty = isBlank(rawLng);

  if (latEmpty !== lngEmpty) {
    const msg = 'La latitude et la longitude doivent être renseignées ensemble.';
    fieldErrors.latitude = msg;
    fieldErrors.longitude = msg;
    return undefined;
  }

  if (latEmpty && lngEmpty) {
    return isPatch ? { latitude: null, longitude: null } : undefined;
  }

  const lat = parseFiniteNumber(rawLat);
  const lng = parseFiniteNumber(rawLng);
  let valid = true;

  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    fieldErrors.latitude = 'La latitude doit être comprise entre -90 et 90.';
    valid = false;
  } else if (countDecimals(rawLat) > ENGIN_LIMITS.COORD_DECIMALS_MAX) {
    fieldErrors.latitude = `La latitude accepte au maximum ${ENGIN_LIMITS.COORD_DECIMALS_MAX} décimales.`;
    valid = false;
  }

  if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
    fieldErrors.longitude = 'La longitude doit être comprise entre -180 et 180.';
    valid = false;
  } else if (countDecimals(rawLng) > ENGIN_LIMITS.COORD_DECIMALS_MAX) {
    fieldErrors.longitude = `La longitude accepte au maximum ${ENGIN_LIMITS.COORD_DECIMALS_MAX} décimales.`;
    valid = false;
  }

  return valid ? { latitude: lat, longitude: lng } : undefined;
}

function validateEnginFields(input, { mode, currentYear, fieldErrors }) {
  const isPatch = mode === 'patch';
  const hasOwn = (key) =>
    typeof input === 'object' && input !== null && Object.hasOwn(input, key);
  const payload = {};

  if (!isPatch || hasOwn('typeEngin')) {
    if (!isValidEnginType(input?.typeEngin)) {
      fieldErrors.typeEngin = 'Veuillez sélectionner un type d’engin valide.';
    } else {
      payload.typeEngin = input.typeEngin;
    }
  }

  if (!isPatch || hasOwn('prixJournalier')) {
    const rawPrice = input?.prixJournalier;
    if (isBlank(rawPrice)) {
      fieldErrors.prixJournalier = 'Le prix journalier est obligatoire.';
    } else {
      const price = parseFiniteNumber(rawPrice);
      if (!Number.isFinite(price) || price < 0) {
        fieldErrors.prixJournalier =
          'Le prix journalier doit être un nombre supérieur ou égal à 0 GNF.';
      } else if (countDecimals(rawPrice) > ENGIN_LIMITS.PRICE_DECIMALS_MAX) {
        fieldErrors.prixJournalier =
          'Le prix journalier accepte au maximum 2 décimales.';
      } else {
        payload.prixJournalier = price;
      }
    }
  }

  if (!isPatch || hasOwn('localisation')) {
    const rawLoc = input?.localisation;
    if (isBlank(rawLoc)) {
      fieldErrors.localisation = 'La localisation est obligatoire.';
    } else if (typeof rawLoc !== 'string') {
      fieldErrors.localisation = 'La localisation doit être un texte valide.';
    } else {
      const trimmed = rawLoc.trim();
      if (trimmed.length > ENGIN_LIMITS.LOCALISATION_MAX) {
        fieldErrors.localisation = `La localisation ne doit pas dépasser ${ENGIN_LIMITS.LOCALISATION_MAX} caractères.`;
      } else {
        payload.localisation = trimmed;
      }
    }
  }

  if (!isPatch || hasOwn('modele')) {
    const rawModele = input?.modele;
    if (isBlank(rawModele)) {
      if (isPatch) {
        payload.modele = null;
      }
    } else if (typeof rawModele !== 'string') {
      fieldErrors.modele = 'Le modèle doit être un texte valide.';
    } else {
      const trimmed = rawModele.trim();
      if (trimmed.length > ENGIN_LIMITS.MODELE_MAX) {
        fieldErrors.modele = `Le modèle ne doit pas dépasser ${ENGIN_LIMITS.MODELE_MAX} caractères.`;
      } else {
        payload.modele = trimmed;
      }
    }
  }

  if (!isPatch || hasOwn('description')) {
    const rawDesc = input?.description;
    if (isBlank(rawDesc)) {
      if (isPatch) {
        payload.description = null;
      }
    } else if (typeof rawDesc !== 'string') {
      fieldErrors.description = 'La description doit être un texte valide.';
    } else {
      const trimmed = rawDesc.trim();
      if (trimmed.length > ENGIN_LIMITS.DESCRIPTION_MAX) {
        fieldErrors.description = `La description ne doit pas dépasser ${ENGIN_LIMITS.DESCRIPTION_MAX} caractères.`;
      } else {
        payload.description = trimmed;
      }
    }
  }

  if (!isPatch || hasOwn('latitude') || hasOwn('longitude')) {
    const coords = validateCoordinatePair(input?.latitude, input?.longitude, {
      isPatch,
      fieldErrors,
    });
    if (coords) {
      payload.latitude = coords.latitude;
      payload.longitude = coords.longitude;
    }
  }

  if (!isPatch || hasOwn('anneeFabrication')) {
    const rawYear = input?.anneeFabrication;
    if (isBlank(rawYear)) {
      if (isPatch) {
        payload.anneeFabrication = null;
      }
    } else {
      const year = parseFiniteNumber(rawYear);
      if (
        !Number.isFinite(year) ||
        !Number.isInteger(year) ||
        year < ENGIN_LIMITS.YEAR_MIN ||
        year > currentYear
      ) {
        fieldErrors.anneeFabrication = `L’année de fabrication doit être un entier entre ${ENGIN_LIMITS.YEAR_MIN} et ${currentYear}.`;
      } else {
        payload.anneeFabrication = year;
      }
    }
  }

  if (!isPatch || hasOwn('rayonInterventionKm')) {
    const rawRayon = input?.rayonInterventionKm;
    if (isBlank(rawRayon)) {
      if (isPatch) {
        payload.rayonInterventionKm = null;
      }
    } else {
      const rayon = parseFiniteNumber(rawRayon);
      if (!Number.isFinite(rayon) || !Number.isInteger(rayon) || rayon <= 0) {
        fieldErrors.rayonInterventionKm =
          'Le rayon d’intervention doit être un entier supérieur à 0 km.';
      } else {
        payload.rayonInterventionKm = rayon;
      }
    }
  }

  if (!isPatch) {
    if (!isBlank(input?.statut)) {
      if (!isValidOwnerStatut(input.statut)) {
        fieldErrors.statut =
          'À la création, seul le statut Disponible ou En maintenance est autorisé.';
      } else {
        payload.statut = input.statut;
      }
    }
  } else if (hasOwn('statut')) {
    if (!isValidOwnerStatut(input?.statut)) {
      fieldErrors.statut =
        'Seuls les statuts Disponible et En maintenance sont sélectionnables.';
    } else {
      payload.statut = input.statut;
    }
  }

  return payload;
}

export function validateEnginCreateForm(input, { currentYear = getCurrentYear() } = {}) {
  const fieldErrors = {};
  const payload = validateEnginFields(input, {
    mode: 'post',
    currentYear,
    fieldErrors,
  });

  if (Object.keys(fieldErrors).length > 0) {
    return { payload: null, fieldErrors };
  }
  return { payload, fieldErrors };
}

export function validateEnginUpdateForm(
  draft,
  { currentYear = getCurrentYear(), currentStatut } = {},
) {
  const fieldErrors = {};

  if (currentStatut === ENGIN_STATUT.RETIRE) {
    fieldErrors.statut = 'Un engin retiré ne peut plus être modifié.';
    return { payload: null, fieldErrors };
  }

  if (
    currentStatut === ENGIN_STATUT.EN_LOCATION &&
    draft &&
    Object.hasOwn(draft, 'statut') &&
    draft.statut !== ENGIN_STATUT.EN_LOCATION
  ) {
    fieldErrors.statut =
      'Impossible de changer le statut tant que l’engin est en location.';
  }

  const payload = validateEnginFields(draft, {
    mode: 'patch',
    currentYear,
    fieldErrors,
  });

  if (Object.keys(fieldErrors).length > 0) {
    return { payload: null, fieldErrors };
  }
  return { payload, fieldErrors };
}

/**
 * Valide les filtres du catalogue GET /engins.
 */
export function validateCatalogFilters(input = {}) {
  const fieldErrors = {};
  const params = {};

  if (!isBlank(input.typeEngin)) {
    if (!isValidEnginType(input.typeEngin)) {
      fieldErrors.typeEngin = 'Type d’engin invalide.';
    } else {
      params.typeEngin = input.typeEngin;
    }
  }

  let prixMin;
  let prixMax;

  if (!isBlank(input.prixMin)) {
    prixMin = parseFiniteNumber(input.prixMin);
    if (!Number.isFinite(prixMin) || prixMin < 0) {
      fieldErrors.prixMin = 'Le prix minimum doit être supérieur ou égal à 0.';
    } else {
      params.prixMin = prixMin;
    }
  }

  if (!isBlank(input.prixMax)) {
    prixMax = parseFiniteNumber(input.prixMax);
    if (!Number.isFinite(prixMax) || prixMax < 0) {
      fieldErrors.prixMax = 'Le prix maximum doit être supérieur ou égal à 0.';
    } else {
      params.prixMax = prixMax;
    }
  }

  if (
    Number.isFinite(prixMin) &&
    Number.isFinite(prixMax) &&
    prixMin > prixMax
  ) {
    fieldErrors.prixMax =
      'Le prix maximum doit être supérieur ou égal au prix minimum.';
  }

  const hasLat = !isBlank(input.latitude);
  const hasLng = !isBlank(input.longitude);
  const hasRayon = !isBlank(input.rayonKm);

  if (hasLat || hasLng || hasRayon) {
    if (!(hasLat && hasLng && hasRayon)) {
      const msg =
        'Pour la recherche par proximité, renseignez la latitude, la longitude et le rayon (km).';
      if (!hasLat) fieldErrors.latitude = msg;
      if (!hasLng) fieldErrors.longitude = msg;
      if (!hasRayon) fieldErrors.rayonKm = msg;
    } else {
      const lat = parseFiniteNumber(input.latitude);
      const lng = parseFiniteNumber(input.longitude);
      const rayon = parseFiniteNumber(input.rayonKm);

      if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
        fieldErrors.latitude = 'Latitude comprise entre -90 et 90.';
      }
      if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
        fieldErrors.longitude = 'Longitude comprise entre -180 et 180.';
      }
      if (!Number.isFinite(rayon) || rayon <= 0) {
        fieldErrors.rayonKm = 'Le rayon doit être strictement supérieur à 0 km.';
      }

      if (
        !fieldErrors.latitude &&
        !fieldErrors.longitude &&
        !fieldErrors.rayonKm
      ) {
        params.latitude = lat;
        params.longitude = lng;
        params.rayonKm = rayon;
      }
    }
  }

  if (!isBlank(input.page)) {
    const page = parseFiniteNumber(input.page);
    if (!Number.isFinite(page) || !Number.isInteger(page) || page < 1) {
      fieldErrors.page = 'La page doit être un entier supérieur ou égal à 1.';
    } else {
      params.page = page;
    }
  }

  if (!isBlank(input.limite)) {
    const limite = parseFiniteNumber(input.limite);
    if (
      !Number.isFinite(limite) ||
      !Number.isInteger(limite) ||
      limite < 1 ||
      limite > ENGIN_LIMITS.MAX_LIMIT
    ) {
      fieldErrors.limite = `La limite doit être comprise entre 1 et ${ENGIN_LIMITS.MAX_LIMIT}.`;
    } else {
      params.limite = limite;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { params: null, fieldErrors };
  }
  return { params, fieldErrors };
}

/**
 * Vérifie si deux périodes [aStart, aEnd] et [bStart, bEnd] (inclusives)
 * se chevauchent ou se suivent sans au moins 1 jour d'intervalle.
 */
export function arePeriodsOverlappingOrAdjacent(a, b) {
  if (!a?.dateDebut || !a?.dateFin || !b?.dateDebut || !b?.dateFin) {
    return false;
  }
  const aEndPlusOne = addDaysIso(a.dateFin, 1);
  const bEndPlusOne = addDaysIso(b.dateFin, 1);
  if (!aEndPlusOne || !bEndPlusOne) {
    return false;
  }
  return !(aEndPlusOne < b.dateDebut || bEndPlusOne < a.dateDebut);
}

/**
 * Valide une période de disponibilité (création ou modification).
 * - dateDebut et dateFin toujours obligatoires (YYYY-MM-DD).
 * - dateFin >= dateDebut et dateFin >= aujourd'hui (UTC).
 * - dateDebut >= aujourd'hui (UTC), sauf si inchangée en modification.
 * - Détecte aussi localement un chevauchement / contiguïté à titre préventif (l'API reste source de vérité avec 409).
 */
export function validateDisponibiliteForm(
  input,
  {
    todayUtc = todayUtcIso(),
    original = null,
    existingPeriods = [],
    checkOverlapLocally = true,
  } = {},
) {
  const fieldErrors = {};
  const dateDebut = typeof input?.dateDebut === 'string' ? input.dateDebut.trim() : '';
  const dateFin = typeof input?.dateFin === 'string' ? input.dateFin.trim() : '';

  if (!dateDebut) {
    fieldErrors.dateDebut = 'La date de début est obligatoire.';
  } else if (!isIsoDate(dateDebut)) {
    fieldErrors.dateDebut = 'Utilisez une date valide au format AAAA-MM-JJ.';
  }

  if (!dateFin) {
    fieldErrors.dateFin = 'La date de fin est obligatoire.';
  } else if (!isIsoDate(dateFin)) {
    fieldErrors.dateFin = 'Utilisez une date valide au format AAAA-MM-JJ.';
  }

  const debutUnchanged = Boolean(original && original.dateDebut === dateDebut);
  if (!fieldErrors.dateDebut && !debutUnchanged && dateDebut < todayUtc) {
    fieldErrors.dateDebut =
      'La date de début ne peut pas être dans le passé (UTC).';
  }

  if (!fieldErrors.dateFin && dateFin < todayUtc) {
    fieldErrors.dateFin =
      'La date de fin doit être au moins égale à la date du jour (UTC).';
  }

  if (!fieldErrors.dateDebut && !fieldErrors.dateFin && dateFin < dateDebut) {
    fieldErrors.dateFin =
      'La date de fin doit être égale ou postérieure à la date de début.';
  }

  if (
    checkOverlapLocally &&
    !fieldErrors.dateDebut &&
    !fieldErrors.dateFin &&
    Array.isArray(existingPeriods)
  ) {
    const conflict = existingPeriods.find((period) => {
      if (original && String(period.id) === String(original.id)) {
        return false;
      }
      return arePeriodsOverlappingOrAdjacent(
        { dateDebut, dateFin },
        period,
      );
    });
    if (conflict) {
      fieldErrors.dateDebut = `Cette période chevauche ou touche sans intervalle la disponibilité du ${conflict.dateDebut} au ${conflict.dateFin}.`;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { payload: null, fieldErrors };
  }

  return {
    payload: { dateDebut, dateFin },
    fieldErrors,
  };
}

/**
 * Valide un fichier photo avant envoi multipart/form-data (champ "photo").
 */
export function validatePhotoFile(file, { existingCount = 0 } = {}) {
  if (existingCount >= ENGIN_LIMITS.MAX_PHOTOS) {
    return `Limite atteinte : un engin ne peut pas dépasser ${ENGIN_LIMITS.MAX_PHOTOS} photos.`;
  }
  if (!file) {
    return 'Veuillez sélectionner une image.';
  }

  const mime = typeof file.type === 'string' ? file.type.toLowerCase() : '';
  const name = typeof file.name === 'string' ? file.name.toLowerCase() : '';
  const hasAllowedMime = ENGIN_LIMITS.ALLOWED_PHOTO_TYPES.includes(mime);
  const hasAllowedExt = ENGIN_LIMITS.ALLOWED_PHOTO_EXTENSIONS.some((ext) =>
    name.endsWith(ext),
  );

  if (!hasAllowedMime && !(mime === '' && hasAllowedExt)) {
    return 'Format non pris en charge. Utilisez une image JPEG, PNG ou WebP.';
  }
  if (file.size === 0) {
    return 'Le fichier image est vide.';
  }
  if (file.size > ENGIN_LIMITS.MAX_PHOTO_BYTES) {
    return 'Image trop volumineuse : la taille maximale autorisée est de 2 Mo.';
  }
  return null;
}
