import assert from 'node:assert/strict';
import test from 'node:test';
import { ApiRequestError } from '../../../services/api/apiClient.js';
import {
  buildEnginsQueryString,
  enginsApi,
  parseEnginApiError,
} from './enginsApi.js';

function withMockedFetch(handler, fn) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = handler;
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      globalThis.fetch = originalFetch;
    });
}

test('buildEnginsQueryString omet les champs vides et groupe le triplet GPS', () => {
  assert.equal(buildEnginsQueryString({}), '');
  assert.equal(
    buildEnginsQueryString({
      typeEngin: 'TRACTEUR',
      prixMin: 100000,
      latitude: 10.37,
      longitude: -12.09,
      // rayonKm manquant : aucun paramètre GPS ne doit être envoyé
      page: 2,
      limite: 20,
    }),
    '?typeEngin=TRACTEUR&prixMin=100000&page=2&limite=20',
  );
  assert.equal(
    buildEnginsQueryString({
      latitude: 10.37,
      longitude: -12.09,
      rayonKm: 25,
    }),
    '?latitude=10.37&longitude=-12.09&rayonKm=25',
  );
});

test('enginsApi.uploadPhoto envoie un FormData champ "photo" sans forcer Content-Type JSON', async () => {
  let capturedRequest = null;

  await withMockedFetch(
    async (url, init) => {
      capturedRequest = { url, init };
      return new Response(
        JSON.stringify({
          photo: {
            id: 5,
            url: 'http://localhost:3000/uploads/p5.jpg',
            estPrincipale: true,
          },
        }),
        {
          status: 201,
          headers: { 'content-type': 'application/json' },
        },
      );
    },
    async () => {
      const fakeFile = new File(['abc'], 'tracteur.jpg', {
        type: 'image/jpeg',
      });
      const res = await enginsApi.uploadPhoto(12, fakeFile);
      assert.equal(res.photo.id, 5);
    },
  );

  assert.equal(capturedRequest.url.endsWith('/engins/12/photos'), true);
  assert.equal(capturedRequest.init.method, 'POST');
  assert.equal(capturedRequest.init.credentials, 'include');
  assert.equal(capturedRequest.init.body instanceof FormData, true);
  assert.equal(capturedRequest.init.body.has('photo'), true);
  assert.equal(capturedRequest.init.headers.has('Content-Type'), false);
});

test('enginsApi.setMainPhoto envoie toujours { estPrincipale: true }', async () => {
  let capturedBody = null;
  let capturedMethod = null;
  let capturedUrl = null;

  await withMockedFetch(
    async (url, init) => {
      capturedUrl = url;
      capturedMethod = init.method;
      capturedBody = JSON.parse(init.body);
      return new Response(
        JSON.stringify({ photo: { id: 8, url: '/u/8.jpg', estPrincipale: true } }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    },
    async () => {
      await enginsApi.setMainPhoto(4, 8);
    },
  );

  assert.equal(capturedUrl.endsWith('/engins/4/photos/8'), true);
  assert.equal(capturedMethod, 'PATCH');
  assert.deepEqual(capturedBody, { estPrincipale: true });
});

test('parseEnginApiError préserve les erreurs imbriquées avec point et les drapeaux HTTP', () => {
  const error = new ApiRequestError({
    statusCode: 409,
    message: 'Chevauchement de disponibilité',
    errors: [
      { champ: 'dateDebut', message: 'Période en conflit.' },
      { champ: 'organisation.nom', message: 'Champ imbriqué.' },
    ],
  });

  const parsed = parseEnginApiError(error);
  assert.equal(parsed.statusCode, 409);
  assert.equal(parsed.isConflict, true);
  assert.equal(parsed.isForbidden, false);
  assert.equal(parsed.fieldErrors.dateDebut, 'Période en conflit.');
  assert.equal(parsed.fieldErrors['organisation.nom'], 'Champ imbriqué.');
});
