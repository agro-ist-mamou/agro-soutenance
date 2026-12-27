import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearRememberedEmail,
  isValidEmailIdentifier,
  loadRememberedEmail,
  REMEMBERED_EMAIL_KEY,
  syncRememberedEmail,
} from './rememberMeStorage.js';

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

test('isValidEmailIdentifier validates basic e-mail addresses and rejects phones', () => {
  assert.equal(isValidEmailIdentifier('moussa@agro.gn'), true);
  assert.equal(isValidEmailIdentifier('  Moussa@AGRO.gn '), true);
  assert.equal(isValidEmailIdentifier('+224622000000'), false);
  assert.equal(isValidEmailIdentifier('622000000'), false);
  assert.equal(isValidEmailIdentifier('not-an-email'), false);
  assert.equal(isValidEmailIdentifier(''), false);
});

test('syncRememberedEmail saves normalized e-mail when checked and never stores extra data', () => {
  const storage = createMemoryStorage();
  const saved = syncRememberedEmail({
    remember: true,
    identifier: '  Moussa@Agro.GN  ',
    storage,
  });

  assert.equal(saved, true);
  assert.deepEqual(storage.dump(), {
    [REMEMBERED_EMAIL_KEY]: 'moussa@agro.gn',
  });
  assert.equal(loadRememberedEmail(storage), 'moussa@agro.gn');
});

test('syncRememberedEmail refuses to store phone numbers and clears previous e-mail', () => {
  const storage = createMemoryStorage({
    [REMEMBERED_EMAIL_KEY]: 'ancien@agro.gn',
  });

  const saved = syncRememberedEmail({
    remember: true,
    identifier: '+224622000000',
    storage,
  });

  assert.equal(saved, false);
  assert.deepEqual(storage.dump(), {});
  assert.equal(loadRememberedEmail(storage), '');
});

test('syncRememberedEmail clears stored e-mail when remember is unchecked', () => {
  const storage = createMemoryStorage({
    [REMEMBERED_EMAIL_KEY]: 'moussa@agro.gn',
  });

  const saved = syncRememberedEmail({
    remember: false,
    identifier: 'moussa@agro.gn',
    storage,
  });

  assert.equal(saved, false);
  assert.deepEqual(storage.dump(), {});
  assert.equal(loadRememberedEmail(storage), '');
});

test('loadRememberedEmail clears corrupted or non-email values', () => {
  const storage = createMemoryStorage({
    [REMEMBERED_EMAIL_KEY]: '+224622999999',
  });

  assert.equal(loadRememberedEmail(storage), '');
  assert.deepEqual(storage.dump(), {});
});

test('clearRememberedEmail and helpers fail safely when storage throws or is unavailable', () => {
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

  assert.equal(loadRememberedEmail(throwingStorage), '');
  assert.equal(
    syncRememberedEmail({
      remember: true,
      identifier: 'moussa@agro.gn',
      storage: throwingStorage,
    }),
    false,
  );
  assert.doesNotThrow(() => clearRememberedEmail(throwingStorage));
  assert.equal(loadRememberedEmail(null), '');
});
