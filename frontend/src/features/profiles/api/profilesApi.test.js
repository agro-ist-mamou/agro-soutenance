import assert from 'node:assert/strict';
import test from 'node:test';
import { ApiRequestError } from '../../../services/api/apiClient.js';
import {
  parseProfileApiError,
  shouldShowProfileGlobalError,
} from './profilesApi.js';

test('parseProfileApiError preserves 404 contractual message and requests user refresh', () => {
  const parsed = parseProfileApiError(
    new ApiRequestError({
      statusCode: 404,
      message: 'Profil introuvable',
    }),
  );

  assert.equal(parsed.statusCode, 404);
  assert.equal(parsed.message, 'Profil introuvable');
  assert.equal(parsed.isNotFound, true);
  assert.equal(parsed.isConflict, false);
  assert.equal(parsed.shouldRefreshUser, true);
});

test('parseProfileApiError handles 409 duplicate with errors array on field type', () => {
  const parsed = parseProfileApiError(
    new ApiRequestError({
      statusCode: 409,
      message: 'Vous avez déjà un profil de ce type.',
      errors: [
        {
          champ: 'type',
          message: 'Vous avez déjà un profil de ce type.',
        },
      ],
    }),
  );

  assert.equal(parsed.statusCode, 409);
  assert.equal(parsed.message, 'Vous avez déjà un profil de ce type.');
  assert.equal(parsed.fieldErrors.type, 'Vous avez déjà un profil de ce type.');
  assert.equal(parsed.isConflict, true);
  assert.equal(parsed.shouldRefreshUser, true);
  assert.equal(
    shouldShowProfileGlobalError({
      globalError: parsed.message,
      fieldErrors: parsed.fieldErrors,
    }),
    false,
  );
});

test('shouldShowProfileGlobalError avoids duplicate banners and preserves distinct global errors', () => {
  assert.equal(
    shouldShowProfileGlobalError({
      globalError: 'Vous avez déjà un profil de ce type.',
      fieldErrors: { type: 'Vous avez déjà un profil de ce type.' },
    }),
    false,
  );
  assert.equal(
    shouldShowProfileGlobalError({
      globalError: null,
      fieldErrors: { type: 'Vous avez déjà un profil de ce type.' },
    }),
    false,
  );
  assert.equal(
    shouldShowProfileGlobalError({
      globalError: 'Impossible de contacter le serveur.',
      fieldErrors: {},
    }),
    true,
  );
  assert.equal(
    shouldShowProfileGlobalError({
      globalError: 'Erreur serveur temporaire.',
      fieldErrors: { type: 'Autre message' },
    }),
    true,
  );
});

test('parseProfileApiError maps nested 400 validation errors without triggering user refresh', () => {
  const parsed = parseProfileApiError(
    new ApiRequestError({
      statusCode: 400,
      message: 'Données invalides',
      errors: [
        {
          champ: 'organisation.nom',
          message: "Le nom de l'organisation est obligatoire.",
        },
        {
          champ: 'details.tailleExploitation',
          message: "Taille de l'exploitation invalide.",
        },
      ],
    }),
  );

  assert.equal(parsed.statusCode, 400);
  assert.deepEqual(parsed.fieldErrors, {
    'organisation.nom': "Le nom de l'organisation est obligatoire.",
    'details.tailleExploitation': "Taille de l'exploitation invalide.",
  });
  assert.equal(parsed.shouldRefreshUser, false);
});
