import assert from 'node:assert/strict';
import test from 'node:test';
import {
  arePeriodsOverlappingOrAdjacent,
  buildEnginFormValues,
  buildEnginPatchDraft,
  validateCatalogFilters,
  validateDisponibiliteForm,
  validateEnginCreateForm,
  validateEnginUpdateForm,
  validatePhotoFile,
} from './enginValidation.js';

test('validateEnginCreateForm accepte une fiche valide avec champs obligatoires et optionnels', () => {
  const { payload, fieldErrors } = validateEnginCreateForm(
    {
      typeEngin: 'TRACTEUR',
      prixJournalier: '250000.50',
      localisation: '  Mamou Centre  ',
      modele: '  Massey Ferguson 240 ',
      description: 'Très bon état',
      latitude: '10.3755123',
      longitude: '-12.0915123',
      anneeFabrication: '2020',
      rayonInterventionKm: '40',
      statut: 'EN_MAINTENANCE',
    },
    { currentYear: 2027 },
  );

  assert.deepEqual(fieldErrors, {});
  assert.deepEqual(payload, {
    typeEngin: 'TRACTEUR',
    prixJournalier: 250000.5,
    localisation: 'Mamou Centre',
    modele: 'Massey Ferguson 240',
    description: 'Très bon état',
    latitude: 10.3755123,
    longitude: -12.0915123,
    anneeFabrication: 2020,
    rayonInterventionKm: 40,
    statut: 'EN_MAINTENANCE',
  });
});

test('validateEnginCreateForm rejette les champs invalides et les statuts réservés', () => {
  const { payload, fieldErrors } = validateEnginCreateForm(
    {
      typeEngin: 'FUSEE',
      prixJournalier: '100.123',
      localisation: '   ',
      modele: 'a'.repeat(101),
      description: 'b'.repeat(2001),
      latitude: '10.5',
      longitude: '',
      anneeFabrication: '1949',
      rayonInterventionKm: '0',
      statut: 'EN_LOCATION',
    },
    { currentYear: 2027 },
  );

  assert.equal(payload, null);
  assert.ok(fieldErrors.typeEngin);
  assert.ok(fieldErrors.prixJournalier);
  assert.ok(fieldErrors.localisation);
  assert.ok(fieldErrors.modele);
  assert.ok(fieldErrors.description);
  assert.ok(fieldErrors.latitude);
  assert.ok(fieldErrors.longitude);
  assert.ok(fieldErrors.anneeFabrication);
  assert.ok(fieldErrors.rayonInterventionKm);
  assert.ok(fieldErrors.statut);
});

test('validateEnginCreateForm exige la paire latitude/longitude et les bornes géographiques', () => {
  const outOfRange = validateEnginCreateForm(
    {
      typeEngin: 'AUTRE',
      prixJournalier: '0',
      localisation: 'Kindia',
      latitude: '95',
      longitude: '-185',
    },
    { currentYear: 2027 },
  );
  assert.equal(outOfRange.payload, null);
  assert.ok(outOfRange.fieldErrors.latitude);
  assert.ok(outOfRange.fieldErrors.longitude);

  const tooManyDecimals = validateEnginCreateForm(
    {
      typeEngin: 'AUTRE',
      prixJournalier: '0',
      localisation: 'Kindia',
      latitude: '10.12345678',
      longitude: '-12.1234567',
    },
    { currentYear: 2027 },
  );
  assert.equal(tooManyDecimals.payload, null);
  assert.ok(tooManyDecimals.fieldErrors.latitude);
});

test('buildEnginPatchDraft + validateEnginUpdateForm envoient un diff minimal et null sur champ optionnel vidé', () => {
  const initialEngin = {
    id: 7,
    typeEngin: 'TRACTEUR',
    prixJournalier: 200000,
    localisation: 'Mamou',
    modele: 'John Deere',
    description: 'Ancienne description',
    latitude: 10.3,
    longitude: -12.1,
    anneeFabrication: 2019,
    rayonInterventionKm: 30,
    statut: 'DISPONIBLE',
  };

  const formValues = buildEnginFormValues(initialEngin);
  // Aucune modification -> draft vide
  assert.deepEqual(buildEnginPatchDraft(initialEngin, formValues), {});

  // Modification ciblée : prix changé, description vidée, coords vidées
  const updatedValues = {
    ...formValues,
    prixJournalier: '220000',
    description: '   ',
    latitude: '',
    longitude: '',
  };
  const draft = buildEnginPatchDraft(initialEngin, updatedValues);
  const { payload, fieldErrors } = validateEnginUpdateForm(draft, {
    currentYear: 2027,
    currentStatut: 'DISPONIBLE',
  });

  assert.deepEqual(fieldErrors, {});
  assert.deepEqual(payload, {
    prixJournalier: 220000,
    description: null,
    latitude: null,
    longitude: null,
  });
  assert.equal(Object.hasOwn(payload, 'typeEngin'), false);
  assert.equal(Object.hasOwn(payload, 'localisation'), false);
});

test('validateEnginUpdateForm refuse de vider un champ obligatoire et bloque RETIRE / changement sur EN_LOCATION', () => {
  const clearRequired = validateEnginUpdateForm(
    { localisation: '' },
    { currentYear: 2027, currentStatut: 'DISPONIBLE' },
  );
  assert.equal(clearRequired.payload, null);
  assert.ok(clearRequired.fieldErrors.localisation);

  const editRetired = validateEnginUpdateForm(
    { prixJournalier: '300000' },
    { currentYear: 2027, currentStatut: 'RETIRE' },
  );
  assert.equal(editRetired.payload, null);
  assert.ok(editRetired.fieldErrors.statut);

  const changeRentedStatus = validateEnginUpdateForm(
    { statut: 'EN_MAINTENANCE' },
    { currentYear: 2027, currentStatut: 'EN_LOCATION' },
  );
  assert.equal(changeRentedStatus.payload, null);
  assert.ok(changeRentedStatus.fieldErrors.statut);
});

test('validateCatalogFilters vérifie prixMin <= prixMax, triplet GPS et limite 1..50', () => {
  const valid = validateCatalogFilters({
    typeEngin: 'MOISSONNEUSE',
    prixMin: '100000',
    prixMax: '500000',
    latitude: '10.37',
    longitude: '-12.09',
    rayonKm: '25',
    page: '2',
    limite: '20',
  });
  assert.deepEqual(valid.fieldErrors, {});
  assert.deepEqual(valid.params, {
    typeEngin: 'MOISSONNEUSE',
    prixMin: 100000,
    prixMax: 500000,
    latitude: 10.37,
    longitude: -12.09,
    rayonKm: 25,
    page: 2,
    limite: 20,
  });

  const invalid = validateCatalogFilters({
    prixMin: '500',
    prixMax: '100',
    latitude: '10.37',
    limite: '51',
    page: '0',
  });
  assert.equal(invalid.params, null);
  assert.ok(invalid.fieldErrors.prixMax);
  assert.ok(invalid.fieldErrors.longitude);
  assert.ok(invalid.fieldErrors.rayonKm);
  assert.ok(invalid.fieldErrors.limite);
  assert.ok(invalid.fieldErrors.page);
});

test('arePeriodsOverlappingOrAdjacent détecte chevauchements et périodes contiguës', () => {
  assert.equal(
    arePeriodsOverlappingOrAdjacent(
      { dateDebut: '2027-02-01', dateFin: '2027-02-05' },
      { dateDebut: '2027-02-06', dateFin: '2027-02-10' },
    ),
    true,
  );
  assert.equal(
    arePeriodsOverlappingOrAdjacent(
      { dateDebut: '2027-02-01', dateFin: '2027-02-05' },
      { dateDebut: '2027-02-04', dateFin: '2027-02-08' },
    ),
    true,
  );
  assert.equal(
    arePeriodsOverlappingOrAdjacent(
      { dateDebut: '2027-02-01', dateFin: '2027-02-05' },
      { dateDebut: '2027-02-07', dateFin: '2027-02-10' },
    ),
    false,
  );
});

test('validateDisponibiliteForm gère dates UTC, dateDebut inchangée en édition et conflit local', () => {
  const todayUtc = '2027-01-10';

  const pastCreate = validateDisponibiliteForm(
    { dateDebut: '2027-01-08', dateFin: '2027-01-15' },
    { todayUtc },
  );
  assert.equal(pastCreate.payload, null);
  assert.ok(pastCreate.fieldErrors.dateDebut);

  const unchangedPastEdit = validateDisponibiliteForm(
    { dateDebut: '2027-01-05', dateFin: '2027-01-20' },
    {
      todayUtc,
      original: { id: 1, dateDebut: '2027-01-05', dateFin: '2027-01-12' },
      existingPeriods: [{ id: 1, dateDebut: '2027-01-05', dateFin: '2027-01-12' }],
    },
  );
  assert.deepEqual(unchangedPastEdit.fieldErrors, {});
  assert.deepEqual(unchangedPastEdit.payload, {
    dateDebut: '2027-01-05',
    dateFin: '2027-01-20',
  });

  const adjacentConflict = validateDisponibiliteForm(
    { dateDebut: '2027-01-16', dateFin: '2027-01-20' },
    {
      todayUtc,
      existingPeriods: [{ id: 2, dateDebut: '2027-01-12', dateFin: '2027-01-15' }],
    },
  );
  assert.equal(adjacentConflict.payload, null);
  assert.ok(adjacentConflict.fieldErrors.dateDebut);
});

test('validatePhotoFile applique format JPEG/PNG/WebP, 2 Mo max et limite de 5 photos', () => {
  assert.equal(
    validatePhotoFile(
      { name: 'tracteur.jpg', type: 'image/jpeg', size: 1024 * 500 },
      { existingCount: 0 },
    ),
    null,
  );
  assert.equal(
    validatePhotoFile(
      { name: 'tracteur.webp', type: 'image/webp', size: 2 * 1024 * 1024 },
      { existingCount: 4 },
    ),
    null,
  );
  assert.ok(
    validatePhotoFile(
      { name: 'doc.pdf', type: 'application/pdf', size: 1000 },
      { existingCount: 0 },
    ),
  );
  assert.ok(
    validatePhotoFile(
      { name: 'lourd.png', type: 'image/png', size: 2 * 1024 * 1024 + 1 },
      { existingCount: 0 },
    ),
  );
  assert.ok(
    validatePhotoFile(
      { name: 'ok.png', type: 'image/png', size: 1000 },
      { existingCount: 5 },
    ),
  );
});
