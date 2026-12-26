import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildProfileFormValues,
  buildProfilePatchDraft,
} from './profileDiff.js';

test('buildProfilePatchDraft returns empty object when nothing changed', () => {
  const serverProfile = {
    id: 5,
    type: 'COOPERATIVE',
    organisation: {
      nom: 'Terre Solidaire',
      localisation: 'Mamou',
      latitude: 10.3755,
      longitude: -12.0915,
    },
    details: {
      nombreMembres: 50,
      culturesPrincipales: 'Maïs, riz',
    },
  };

  const formValues = buildProfileFormValues('COOPERATIVE', serverProfile);
  assert.deepEqual(
    buildProfilePatchDraft('COOPERATIVE', serverProfile, formValues),
    {},
  );
});

test('buildProfilePatchDraft sends only changed fields and keeps GPS coordinates paired', () => {
  const serverProfile = {
    id: 5,
    type: 'COOPERATIVE',
    organisation: {
      nom: 'Terre Solidaire',
      localisation: 'Mamou',
      latitude: 10.3755,
      longitude: -12.0915,
    },
    details: {
      nombreMembres: 50,
      culturesPrincipales: 'Maïs, riz',
    },
  };

  const edited = buildProfileFormValues('COOPERATIVE', serverProfile);
  edited.organisation.latitude = '';
  edited.organisation.longitude = '';
  edited.details.culturesPrincipales = '   ';

  const draft = buildProfilePatchDraft('COOPERATIVE', serverProfile, edited);
  assert.deepEqual(draft, {
    organisation: {
      latitude: '',
      longitude: '',
    },
    details: {
      culturesPrincipales: '   ',
    },
  });
});

test('buildProfilePatchDraft omits organisation completely for AGRICULTEUR and PROPRIETAIRE', () => {
  const serverProfile = {
    id: 3,
    type: 'AGRICULTEUR',
    organisation: null,
    details: {
      typeCultures: 'Riz',
      tailleExploitation: 4.5,
      pratiquesActuelles: null,
      typeEquipementsRecherches: null,
      typeSol: null,
    },
  };

  const edited = buildProfileFormValues('AGRICULTEUR', serverProfile);
  edited.details.typeSol = 'Argileux';

  const draft = buildProfilePatchDraft('AGRICULTEUR', serverProfile, edited);
  assert.deepEqual(draft, {
    details: {
      typeSol: 'Argileux',
    },
  });
});
