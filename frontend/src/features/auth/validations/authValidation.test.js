import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildPhoneWithDialCode,
  mapServerFieldErrors,
  resolveSupportedLanguage,
  validateForgotPasswordForm,
  validateLoginForm,
  validateRegisterForm,
  validateResetPasswordForm,
} from './authValidation.js';

test('register: trims outer spaces on text fields, lowercases email, and never trims password', () => {
  const result = validateRegisterForm({
    nom: '  Diallo  ',
    prenom: '  Moussa ',
    email: '  Moussa@AGRO.GN  ',
    dialCode: '+224',
    telephone: ' 622 00 00 00 ',
    motDePasse: '  123456  ',
    localisation: '  Mamou, Guinée  ',
    codeLangue: 'fr',
  });

  assert.equal(Object.keys(result.fieldErrors).length, 0);
  assert.deepEqual(result.payload, {
    nom: 'Diallo',
    prenom: 'Moussa',
    email: 'moussa@agro.gn',
    telephone: '+224622000000',
    motDePasse: '  123456  ',
    localisation: 'Mamou, Guinée',
    codeLangue: 'fr',
  });
});

test('register: requires at least email or telephone under field identifiant', () => {
  const result = validateRegisterForm({
    nom: 'Diallo',
    prenom: 'Moussa',
    email: '   ',
    dialCode: '+224',
    telephone: '   ',
    motDePasse: 'motdepasse123',
    localisation: 'Mamou, Guinée',
    codeLangue: 'fr',
  });

  assert.equal(result.payload, undefined);
  assert.ok(result.fieldErrors.identifiant);
});

test('register: enforces 8-128 characters on motDePasse counting spaces', () => {
  const tooShort = validateRegisterForm({
    nom: 'Diallo',
    prenom: 'Moussa',
    email: 'm@agro.gn',
    dialCode: '+224',
    telephone: '',
    motDePasse: '1234567',
    localisation: 'Mamou',
    codeLangue: 'fr',
  });
  assert.ok(tooShort.fieldErrors.motDePasse);

  const exactEightWithSpaces = validateRegisterForm({
    nom: 'Diallo',
    prenom: 'Moussa',
    email: 'm@agro.gn',
    dialCode: '+224',
    telephone: '',
    motDePasse: ' abcd   ',
    localisation: 'Mamou',
    codeLangue: 'fr',
  });
  assert.equal(exactEightWithSpaces.fieldErrors.motDePasse, undefined);
  assert.equal(exactEightWithSpaces.payload?.motDePasse, ' abcd   ');
});

test('login: allows passwords shorter than 8 characters and never trims password', () => {
  const result = validateLoginForm({
    identifiant: '  +224622000000 ',
    motDePasse: ' ab ',
  });

  assert.equal(Object.keys(result.fieldErrors).length, 0);
  assert.deepEqual(result.payload, {
    identifiant: '+224622000000',
    motDePasse: ' ab ',
  });
});

test('phone builder prefixes default dial code when omitted and preserves international prefix', () => {
  assert.equal(buildPhoneWithDialCode('+224', '622 12 34 56'), '+224622123456');
  assert.equal(
    buildPhoneWithDialCode('+224', '+221 77 123 45 67'),
    '+221771234567',
  );
  assert.equal(
    buildPhoneWithDialCode('+224', '0022370123456'),
    '0022370123456',
  );
  assert.equal(buildPhoneWithDialCode('+224', '   '), undefined);
});

test('language fallback always resolves to fr in lot 1', () => {
  assert.equal(resolveSupportedLanguage('fr'), 'fr');
  assert.equal(resolveSupportedLanguage('en'), 'fr');
  assert.equal(resolveSupportedLanguage(null), 'fr');
});

test('mapServerFieldErrors keeps first error per field', () => {
  const mapped = mapServerFieldErrors([
    { champ: 'email', message: 'Premier message' },
    { champ: 'email', message: 'Second message' },
    { champ: 'motDePasse', message: 'Mot de passe invalide' },
  ]);
  assert.deepEqual(mapped, {
    email: 'Premier message',
    motDePasse: 'Mot de passe invalide',
  });
});

test('forgotPassword: validates email and normalizes case and outer spaces', () => {
  const valid = validateForgotPasswordForm({ email: '  Moussa@AGRO.gn  ' });
  assert.equal(Object.keys(valid.fieldErrors).length, 0);
  assert.deepEqual(valid.payload, { email: 'moussa@agro.gn' });

  const invalid = validateForgotPasswordForm({ email: '+224622000000' });
  assert.equal(invalid.payload, undefined);
  assert.ok(invalid.fieldErrors.email);

  const empty = validateForgotPasswordForm({ email: '   ' });
  assert.equal(empty.payload, undefined);
  assert.ok(empty.fieldErrors.email);
});

test('resetPassword: validates token length, password length without trim, and confirmation match', () => {
  const valid = validateResetPasswordForm({
    token: '  tok_1234567890abcdef  ',
    nouveauMotDePasse: ' secret ',
    confirmationMotDePasse: ' secret ',
  });
  assert.equal(Object.keys(valid.fieldErrors).length, 0);
  assert.deepEqual(valid.payload, {
    token: 'tok_1234567890abcdef',
    nouveauMotDePasse: ' secret ',
  });

  const mismatch = validateResetPasswordForm({
    token: 'tok_1234567890abcdef',
    nouveauMotDePasse: 'motdepasse1',
    confirmationMotDePasse: 'motdepasse2',
  });
  assert.equal(mismatch.payload, undefined);
  assert.ok(mismatch.fieldErrors.confirmationMotDePasse);

  const badToken = validateResetPasswordForm({
    token: 'court',
    nouveauMotDePasse: 'motdepasse1',
    confirmationMotDePasse: 'motdepasse1',
  });
  assert.equal(badToken.payload, undefined);
  assert.ok(badToken.fieldErrors.token);
});
