import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ApiRequestError,
  detectForbiddenReason,
  shouldClearSessionOnAuthError,
} from './apiClient.js';

test('detectForbiddenReason recognizes the three contractual Lot 1 403 messages', () => {
  assert.equal(detectForbiddenReason('Ce compte est suspendu'), 'suspended');
  assert.equal(detectForbiddenReason('Ce compte est banni'), 'banned');
  assert.equal(detectForbiddenReason('Origine non autorisée'), 'origin');
  assert.equal(detectForbiddenReason('Autre refus'), undefined);
});

test('shouldClearSessionOnAuthError preserves session on 403 origin error', () => {
  const originError = new ApiRequestError({
    statusCode: 403,
    message: 'Origine non autorisée',
    forbiddenReason: detectForbiddenReason('Origine non autorisée'),
  });

  assert.equal(originError.forbiddenReason, 'origin');
  assert.equal(shouldClearSessionOnAuthError(originError), false);
});

test('shouldClearSessionOnAuthError clears session on 401 and 403 suspended or banned', () => {
  const unauthorizedError = new ApiRequestError({
    statusCode: 401,
    message: 'Non authentifié',
  });
  const suspendedError = new ApiRequestError({
    statusCode: 403,
    message: 'Ce compte est suspendu',
    forbiddenReason: 'suspended',
  });
  const bannedError = new ApiRequestError({
    statusCode: 403,
    message: 'Ce compte est banni',
    forbiddenReason: 'banned',
  });

  assert.equal(shouldClearSessionOnAuthError(unauthorizedError), true);
  assert.equal(shouldClearSessionOnAuthError(suspendedError), true);
  assert.equal(shouldClearSessionOnAuthError(bannedError), true);
});

test('shouldClearSessionOnAuthError preserves session on unknown 403, network errors, and 500 errors', () => {
  const otherForbiddenError = new ApiRequestError({
    statusCode: 403,
    message: 'Accès refusé',
    forbiddenReason: detectForbiddenReason('Accès refusé'),
  });
  const networkError = new ApiRequestError({
    statusCode: 0,
    message: 'Impossible de contacter le serveur.',
    isNetworkError: true,
  });
  const serverError = new ApiRequestError({
    statusCode: 500,
    message: 'Erreur interne du serveur.',
  });

  assert.equal(shouldClearSessionOnAuthError(otherForbiddenError), false);
  assert.equal(shouldClearSessionOnAuthError(networkError), false);
  assert.equal(shouldClearSessionOnAuthError(serverError), false);
  assert.equal(shouldClearSessionOnAuthError(new Error('inconnue')), false);
});
