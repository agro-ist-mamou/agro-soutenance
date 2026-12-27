import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ACTIVE_PROFILE_STORAGE_KEY,
  clearActiveProfile,
  findActiveProfile,
  getAvailableProfileTypes,
  loadStoredActiveProfile,
  reconcileActiveProfile,
  saveActiveProfile,
} from './activeProfileStorage.js';

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    dump() {
      return Object.fromEntries(store.entries());
    },
  };
}

test('reconcileActiveProfile returns null and clears storage for a simple user (0 profiles)', () => {
  const storage = createMemoryStorage({
    [ACTIVE_PROFILE_STORAGE_KEY]: JSON.stringify({ userId: 12, profileId: 5 }),
  });

  const activeId = reconcileActiveProfile({
    userId: 12,
    profiles: [],
    storage,
  });

  assert.equal(activeId, null);
  assert.deepEqual(storage.dump(), {});
});

test('reconcileActiveProfile auto-selects the unique active profile and persists it with userId', () => {
  const storage = createMemoryStorage();

  const activeId = reconcileActiveProfile({
    userId: 12,
    profiles: [{ id: 5, type: 'COOPERATIVE', nomOrganisation: 'Terre Solidaire' }],
    storage,
  });

  assert.equal(activeId, 5);
  assert.deepEqual(storage.dump(), {
    [ACTIVE_PROFILE_STORAGE_KEY]: JSON.stringify({ userId: 12, profileId: 5 }),
  });
});

test('reconcileActiveProfile preserves a valid stored working profile on multi-profile login for the same user', () => {
  const storage = createMemoryStorage();
  saveActiveProfile({ userId: 12, profileId: 7 }, storage);

  const activeId = reconcileActiveProfile({
    userId: 12,
    profiles: [
      { id: 5, type: 'AGRICULTEUR', nomOrganisation: null },
      { id: 7, type: 'PROPRIETAIRE', nomOrganisation: null },
    ],
    storage,
  });

  assert.equal(activeId, 7);
});

test('reconcileActiveProfile never restores a working profile belonging to a previous account, even with identical profileId', () => {
  const storage = createMemoryStorage();
  // Utilisateur 10 sélectionne le profil #5
  saveActiveProfile({ userId: 10, profileId: 5 }, storage);

  // Changement de compte : utilisateur 20 se connecte sur le même onglet
  // et possède aussi un profil #5 et un profil #8
  assert.equal(loadStoredActiveProfile(20, storage), null);
  assert.deepEqual(storage.dump(), {});

  saveActiveProfile({ userId: 10, profileId: 5 }, storage);
  const activeForUser20 = reconcileActiveProfile({
    userId: 20,
    profiles: [
      { id: 5, type: 'AGRICULTEUR', nomOrganisation: null },
      { id: 8, type: 'FOURNISSEUR', nomOrganisation: 'AgroSem' },
    ],
    storage,
  });

  assert.equal(activeForUser20, null);
  assert.deepEqual(storage.dump(), {});
});

test('reconcileActiveProfile clears storage when the stored profile is no longer in user.profils', () => {
  const storage = createMemoryStorage();
  saveActiveProfile({ userId: 12, profileId: 99 }, storage);

  const activeId = reconcileActiveProfile({
    userId: 12,
    profiles: [
      { id: 5, type: 'AGRICULTEUR', nomOrganisation: null },
      { id: 7, type: 'PROPRIETAIRE', nomOrganisation: null },
    ],
    storage,
  });

  assert.equal(activeId, null);
  assert.deepEqual(storage.dump(), {});
});

test('reconcileActiveProfile supports explicit preferredProfileId after creating a new profile', () => {
  const storage = createMemoryStorage();
  saveActiveProfile({ userId: 12, profileId: 5 }, storage);

  const activeId = reconcileActiveProfile({
    userId: 12,
    profiles: [
      { id: 5, type: 'AGRICULTEUR', nomOrganisation: null },
      { id: 9, type: 'ONG', nomOrganisation: 'AgroAide' },
    ],
    preferredProfileId: 9,
    storage,
  });

  assert.equal(activeId, 9);
  assert.equal(loadStoredActiveProfile(12, storage), 9);
});

test('loadStoredActiveProfile clears corrupted entries and helpers handle blocked storage safely', () => {
  const corrupted = createMemoryStorage({
    [ACTIVE_PROFILE_STORAGE_KEY]: '{not-json',
  });
  assert.equal(loadStoredActiveProfile(12, corrupted), null);
  assert.deepEqual(corrupted.dump(), {});

  const legacyUnscoped = createMemoryStorage({
    [ACTIVE_PROFILE_STORAGE_KEY]: '5',
  });
  assert.equal(loadStoredActiveProfile(12, legacyUnscoped), null);
  assert.deepEqual(legacyUnscoped.dump(), {});

  const throwingStorage = {
    getItem() {
      throw new Error('blocked');
    },
    setItem() {
      throw new Error('quota');
    },
    removeItem() {
      throw new Error('blocked');
    },
  };

  assert.equal(loadStoredActiveProfile(12, throwingStorage), null);
  assert.equal(saveActiveProfile({ userId: 12, profileId: 5 }, throwingStorage), false);
  assert.doesNotThrow(() => clearActiveProfile(throwingStorage));
});

test('getAvailableProfileTypes returns only predefined types absent from active user.profils', () => {
  const profiles = [
    { id: 5, type: 'AGRICULTEUR', nomOrganisation: null },
    { id: 7, type: 'PROPRIETAIRE', nomOrganisation: null },
  ];

  const availableIds = getAvailableProfileTypes(profiles).map((item) => item.id);
  assert.deepEqual(availableIds, ['COOPERATIVE', 'FOURNISSEUR', 'ONG']);
  assert.equal(findActiveProfile(profiles, 7)?.type, 'PROPRIETAIRE');
  assert.equal(findActiveProfile(profiles, 999), null);
});
