import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildPhoneWithDialCode,
  isValidRecoveryIdentifier,
  mapServerFieldErrors,
  normalizeRecoveryIdentifier,
  resolveSupportedLanguage,
  validateForgotPasswordForm,
  validateGoogleCompleteForm,
  validateLoginForm,
  validateRegisterForm,
  validateResetPasswordForm,
  validateVerifyOtpForm,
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

test('language fallback always resolves to fr', () => {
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

test('recovery identifier helper normalizes and validates email or phone', () => {
  assert.equal(
    normalizeRecoveryIdentifier('  Moussa@AGRO.gn  '),
    'moussa@agro.gn',
  );
  assert.equal(normalizeRecoveryIdentifier(' +224 622 00 00 00 '), '+224622000000');
  assert.equal(isValidRecoveryIdentifier('moussa@agro.gn'), true);
  assert.equal(isValidRecoveryIdentifier('+224622000000'), true);
  assert.equal(isValidRecoveryIdentifier('622000000'), true);
  assert.equal(isValidRecoveryIdentifier('00224622000000'), true);
  assert.equal(isValidRecoveryIdentifier('abc'), false);
  assert.equal(isValidRecoveryIdentifier('1234'), false);
});

test('forgotPassword: accepts email or phone under identifiant and rejects invalid values', () => {
  const validEmail = validateForgotPasswordForm({
    identifiant: '  Moussa@AGRO.gn  ',
  });
  assert.equal(Object.keys(validEmail.fieldErrors).length, 0);
  assert.deepEqual(validEmail.payload, { identifiant: 'moussa@agro.gn' });

  const validPhone = validateForgotPasswordForm({
    identifiant: ' +224 622 00 00 00 ',
  });
  assert.equal(Object.keys(validPhone.fieldErrors).length, 0);
  assert.deepEqual(validPhone.payload, { identifiant: '+224622000000' });

  const invalid = validateForgotPasswordForm({ identifiant: 'pas-un-id' });
  assert.equal(invalid.payload, undefined);
  assert.ok(invalid.fieldErrors.identifiant);

  const empty = validateForgotPasswordForm({ identifiant: '   ' });
  assert.equal(empty.payload, undefined);
  assert.ok(empty.fieldErrors.identifiant);
});

test('verifyOtp: requires valid identifiant and exactly 6 digits code', () => {
  const valid = validateVerifyOtpForm({
    identifiant: ' +224 622 00 00 00 ',
    code: ' 482910 ',
  });
  assert.equal(Object.keys(valid.fieldErrors).length, 0);
  assert.deepEqual(valid.payload, {
    identifiant: '+224622000000',
    code: '482910',
  });

  const shortCode = validateVerifyOtpForm({
    identifiant: 'moussa@agro.gn',
    code: '12345',
  });
  assert.equal(shortCode.payload, undefined);
  assert.ok(shortCode.fieldErrors.code);

  const alphaCode = validateVerifyOtpForm({
    identifiant: 'moussa@agro.gn',
    code: '12a456',
  });
  assert.equal(alphaCode.payload, undefined);
  assert.ok(alphaCode.fieldErrors.code);
});

test('resetPassword: validates identifiant, 6-digit OTP, password length without trim, and confirmation match', () => {
  const valid = validateResetPasswordForm({
    identifiant: '  Moussa@AGRO.gn ',
    code: ' 019283 ',
    nouveauMotDePasse: ' secret ',
    confirmationMotDePasse: ' secret ',
  });
  assert.equal(Object.keys(valid.fieldErrors).length, 0);
  assert.deepEqual(valid.payload, {
    identifiant: 'moussa@agro.gn',
    code: '019283',
    nouveauMotDePasse: ' secret ',
  });

  const mismatch = validateResetPasswordForm({
    identifiant: 'moussa@agro.gn',
    code: '019283',
    nouveauMotDePasse: 'motdepasse1',
    confirmationMotDePasse: 'motdepasse2',
  });
  assert.equal(mismatch.payload, undefined);
  assert.ok(mismatch.fieldErrors.confirmationMotDePasse);

  const badCode = validateResetPasswordForm({
    identifiant: 'moussa@agro.gn',
    code: '1234',
    nouveauMotDePasse: 'motdepasse1',
    confirmationMotDePasse: 'motdepasse1',
  });
  assert.equal(badCode.payload, undefined);
  assert.ok(badCode.fieldErrors.code);
});

test('googleComplete: validates required fields, optional phone, paired GPS, and defaults language to fr', () => {
  const minimal = validateGoogleCompleteForm({
    prenom: ' Mamadou ',
    nom: ' Diallo ',
    localisation: ' Mamou ',
    dialCode: '+224',
    telephone: '',
    latitude: '',
    longitude: '',
    codeLangue: '',
  });
  assert.equal(Object.keys(minimal.fieldErrors).length, 0);
  assert.deepEqual(minimal.payload, {
    prenom: 'Mamadou',
    nom: 'Diallo',
    localisation: 'Mamou',
    codeLangue: 'fr',
  });

  const withGpsAndPhone = validateGoogleCompleteForm({
    prenom: 'Mamadou',
    nom: 'Diallo',
    localisation: 'Mamou',
    dialCode: '+224',
    telephone: '622 10 20 30',
    latitude: '10,37',
    longitude: '-12.09',
    codeLangue: 'fr',
  });
  assert.equal(Object.keys(withGpsAndPhone.fieldErrors).length, 0);
  assert.deepEqual(withGpsAndPhone.payload, {
    prenom: 'Mamadou',
    nom: 'Diallo',
    localisation: 'Mamou',
    telephone: '+224622102030',
    latitude: 10.37,
    longitude: -12.09,
    codeLangue: 'fr',
  });

  const halfGps = validateGoogleCompleteForm({
    prenom: 'Mamadou',
    nom: 'Diallo',
    localisation: 'Mamou',
    dialCode: '+224',
    telephone: '',
    latitude: '10.37',
    longitude: '',
    codeLangue: 'fr',
  });
  assert.equal(halfGps.payload, undefined);
  assert.ok(halfGps.fieldErrors.latitude);
  assert.ok(halfGps.fieldErrors.longitude);
});
