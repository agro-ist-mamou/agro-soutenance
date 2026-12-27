import assert from 'node:assert/strict';
import test from 'node:test';
import {
  validateCreateProfileInput,
  validateUpdateProfileInput,
} from './profileValidation.js';

test('create: accepts the 5 official types and rejects unknown types', () => {
  const invalid = validateCreateProfileInput({ type: 'ADMINISTRATEUR' });
  assert.equal(invalid.payload, undefined);
  assert.ok(invalid.fieldErrors.type);

  for (const type of ['AGRICULTEUR', 'PROPRIETAIRE']) {
    const res = validateCreateProfileInput({
      type,
      organisation: { nom: 'Ignoré', localisation: 'Mamou' },
    });
    assert.deepEqual(res.fieldErrors, {});
    assert.deepEqual(res.payload, { type });
  }
});

test('create: requires organisation.nom and organisation.localisation for COOPERATIVE, FOURNISSEUR, and ONG', () => {
  for (const type of ['COOPERATIVE', 'FOURNISSEUR', 'ONG']) {
    const missing = validateCreateProfileInput({
      type,
      organisation: { nom: '   ', localisation: '' },
    });
    assert.equal(missing.payload, undefined);
    assert.ok(missing.fieldErrors['organisation.nom']);
    assert.ok(missing.fieldErrors['organisation.localisation']);
  }
});

test('create: allows more than 7 decimals on GPS coordinates (API-only check) and enforces pairing', () => {
  const unpaired = validateCreateProfileInput({
    type: 'COOPERATIVE',
    organisation: {
      nom: 'Terre Solidaire',
      localisation: 'Mamou',
      latitude: 10.3755,
      longitude: '',
    },
  });
  assert.equal(unpaired.payload, undefined);
  assert.ok(unpaired.fieldErrors['organisation.latitude']);
  assert.ok(unpaired.fieldErrors['organisation.longitude']);

  const highPrecision = validateCreateProfileInput({
    type: 'COOPERATIVE',
    organisation: {
      nom: '  Terre Solidaire  ',
      localisation: '  Mamou  ',
      latitude: '10.3755123456',
      longitude: '-12.0915987654',
    },
    details: {
      nombreMembres: '50',
      culturesPrincipales: '  Maïs, riz  ',
    },
  });
  assert.deepEqual(highPrecision.fieldErrors, {});
  assert.deepEqual(highPrecision.payload, {
    type: 'COOPERATIVE',
    organisation: {
      nom: 'Terre Solidaire',
      localisation: 'Mamou',
      latitude: 10.3755123456,
      longitude: -12.0915987654,
    },
    details: {
      nombreMembres: 50,
      culturesPrincipales: 'Maïs, riz',
    },
  });
});

test('create: validates tailleExploitation and nombreMembres bounds and omits blank optional details', () => {
  const badSize = validateCreateProfileInput({
    type: 'AGRICULTEUR',
    details: {
      tailleExploitation: '12.345',
      typeCultures: '   ',
    },
  });
  assert.equal(badSize.payload, undefined);
  assert.ok(badSize.fieldErrors['details.tailleExploitation']);

  const valid = validateCreateProfileInput({
    type: 'AGRICULTEUR',
    details: {
      tailleExploitation: '4.5',
      typeCultures: '   ',
    },
  });
  assert.deepEqual(valid.fieldErrors, {});
  assert.deepEqual(valid.payload, {
    type: 'AGRICULTEUR',
    details: {
      tailleExploitation: 4.5,
    },
  });

  const badMembers = validateCreateProfileInput({
    type: 'COOPERATIVE',
    organisation: { nom: 'Coop', localisation: 'Labé' },
    details: { nombreMembres: '3.5' },
  });
  assert.ok(badMembers.fieldErrors['details.nombreMembres']);
});

test('update (PATCH): distinguishes omitted fields, null/empty clearing, and required org fields', () => {
  const patch = validateUpdateProfileInput('COOPERATIVE', {
    organisation: {
      latitude: '',
      longitude: null,
    },
    details: {
      culturesPrincipales: '   ',
    },
  });
  assert.deepEqual(patch.fieldErrors, {});
  assert.deepEqual(patch.payload, {
    organisation: {
      latitude: null,
      longitude: null,
    },
    details: {
      culturesPrincipales: null,
    },
  });

  const clearRequired = validateUpdateProfileInput('FOURNISSEUR', {
    organisation: { nom: '   ' },
  });
  assert.equal(clearRequired.payload, undefined);
  assert.ok(clearRequired.fieldErrors['organisation.nom']);
});
