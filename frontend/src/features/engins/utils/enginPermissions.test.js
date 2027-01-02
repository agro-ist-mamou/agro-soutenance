import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canChangeEnginStatus,
  canEditEngin,
  canManageEnginAssets,
  canRetireEngin,
  hasActiveProprietaireProfile,
  isEnginOwner,
} from './enginPermissions.js';
import {
  buildPaginationRange,
  computeEnginStats,
  formatRangeSummary,
} from '../constants/enginConstants.js';

test('hasActiveProprietaireProfile vérifie un profil PROPRIETAIRE actif', () => {
  assert.equal(hasActiveProprietaireProfile([]), false);
  assert.equal(
    hasActiveProprietaireProfile([{ id: 1, type: 'AGRICULTEUR' }]),
    false,
  );
  assert.equal(
    hasActiveProprietaireProfile([
      { id: 2, type: 'PROPRIETAIRE', statut: 'INACTIF' },
    ]),
    false,
  );
  assert.equal(
    hasActiveProprietaireProfile([{ id: 3, type: 'PROPRIETAIRE' }]),
    true,
  );
  assert.equal(
    hasActiveProprietaireProfile([
      { id: 4, type: 'PROPRIETAIRE', statut: 'ACTIF' },
    ]),
    true,
  );
});

test('permissions propriétaire respectent propriétaire, EN_LOCATION et RETIRE', () => {
  const owner = { id: 10 };
  const other = { id: 99 };

  const available = { id: 1, statut: 'DISPONIBLE', proprietaire: { id: 10 } };
  const rented = { id: 2, statut: 'EN_LOCATION', proprietaire: { id: 10 } };
  const retired = { id: 3, statut: 'RETIRE', proprietaire: { id: 10 } };

  assert.equal(isEnginOwner(available, owner), true);
  assert.equal(isEnginOwner(available, other), false);

  assert.equal(canEditEngin(available, owner), true);
  assert.equal(canEditEngin(available, other), false);
  assert.equal(canChangeEnginStatus(available, owner), true);
  assert.equal(canRetireEngin(available, owner), true);
  assert.equal(canManageEnginAssets(available, owner), true);

  // EN_LOCATION : propriétaire peut éditer les autres infos mais pas le statut
  assert.equal(canEditEngin(rented, owner), true);
  assert.equal(canChangeEnginStatus(rented, owner), false);
  assert.equal(canManageEnginAssets(rented, owner), true);

  // RETIRE : lecture seule définitive
  assert.equal(canEditEngin(retired, owner), false);
  assert.equal(canChangeEnginStatus(retired, owner), false);
  assert.equal(canRetireEngin(retired, owner), false);
  assert.equal(canManageEnginAssets(retired, owner), false);
});

test('computeEnginStats calcule fidèlement les compteurs par statut', () => {
  assert.deepEqual(computeEnginStats([]), {
    total: 0,
    disponibles: 0,
    enMaintenance: 0,
    enLocation: 0,
    retires: 0,
  });

  const sample = [
    { id: 1, statut: 'DISPONIBLE' },
    { id: 2, statut: 'DISPONIBLE' },
    { id: 3, statut: 'EN_MAINTENANCE' },
    { id: 4, statut: 'EN_LOCATION' },
    { id: 5, statut: 'RETIRE' },
  ];
  assert.deepEqual(computeEnginStats(sample), {
    total: 5,
    disponibles: 2,
    enMaintenance: 1,
    enLocation: 1,
    retires: 1,
  });
});

test('buildPaginationRange génère une pagination numérotée compacte avec ellipses', () => {
  assert.deepEqual(buildPaginationRange(1, 1), [1]);
  assert.deepEqual(buildPaginationRange(2, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(buildPaginationRange(1, 10), [1, 2, 'ellipsis-right', 10]);
  assert.deepEqual(buildPaginationRange(5, 10), [
    1,
    'ellipsis-left',
    4,
    5,
    6,
    'ellipsis-right',
    10,
  ]);
  assert.deepEqual(buildPaginationRange(10, 10), [1, 'ellipsis-left', 9, 10]);
});

test('formatRangeSummary formate les bornes d’affichage', () => {
  assert.deepEqual(formatRangeSummary(1, 20, 0), { start: 0, end: 0, total: 0 });
  assert.deepEqual(formatRangeSummary(1, 10, 24), { start: 1, end: 10, total: 24 });
  assert.deepEqual(formatRangeSummary(3, 10, 24), { start: 21, end: 24, total: 24 });
});

