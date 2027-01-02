import { createHash, createHmac } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import {
  GoogleCookiesService,
  signerValeurCookie,
  TYPE_COOKIE_OAUTH,
  TYPE_COOKIE_PENDING,
  verifierValeurCookie,
} from './google-cookies';
import { genererContextePkce, validerPayloadIdToken } from './google-verifier';

const SECRET_OAUTH = 'oauth-cookie-secret-distinct-tres-long-32chars!';
const SECRET_JWT = 'jwt-secret-distinct-tres-long-32chars-minimum!';

function creerCookiesService(overrides: Record<string, string | undefined> = {}) {
  const valeurs: Record<string, string | undefined> = {
    OAUTH_COOKIE_SECRET: SECRET_OAUTH,
    JWT_SECRET: SECRET_JWT,
    ...overrides,
  };
  return new GoogleCookiesService({
    get: (cle: string) => valeurs[cle],
  } as ConfigService);
}

describe('Google OAuth — PKCE, ID Token et cookies temporaires', () => {
  const envOriginal = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = envOriginal;
  });

  it('génère state, nonce et PKCE S256 uniques et cohérents', () => {
    const a = genererContextePkce();
    const b = genererContextePkce();

    expect(a.state).not.toBe(b.state);
    expect(a.nonce).not.toBe(b.nonce);
    expect(a.codeVerifier).not.toBe(b.codeVerifier);

    const attendu = createHash('sha256').update(a.codeVerifier).digest('base64url');
    expect(a.codeChallenge).toBe(attendu);
  });

  it('valide un payload ID token Google conforme', () => {
    const identite = validerPayloadIdToken(
      {
        iss: 'https://accounts.google.com',
        aud: 'client-id-agro.apps.googleusercontent.com',
        exp: Math.floor(Date.now() / 1000) + 300,
        nonce: 'nonce-123',
        email_verified: true,
        sub: 'google-sub-999',
        email: '  Mamadou@Gmail.com ',
        given_name: 'Mamadou',
        family_name: 'Diallo',
      },
      'client-id-agro.apps.googleusercontent.com',
      'nonce-123',
    );

    expect(identite).toEqual({
      idGoogle: 'google-sub-999',
      email: 'mamadou@gmail.com',
      prenom: 'Mamadou',
      nom: 'Diallo',
    });
  });

  it.each([
    ['issuer invalide', { iss: 'https://evil.example' }],
    ['audience invalide', { aud: 'autre-app' }],
    ['expiré', { exp: Math.floor(Date.now() / 1000) - 10 }],
    ['nonce invalide', { nonce: 'mauvais-nonce' }],
    ['email_verified false', { email_verified: false }],
    ['email_verified string', { email_verified: 'true' }],
    ['sub manquant', { sub: '' }],
    ['email manquant', { email: undefined }],
  ])('rejette un payload ID token invalide (%s)', (_label, surcharge) => {
    const base = {
      iss: 'accounts.google.com',
      aud: 'client-id-agro',
      exp: Math.floor(Date.now() / 1000) + 300,
      nonce: 'nonce-ok',
      email_verified: true,
      sub: 'sub-1',
      email: 'user@gmail.com',
    };
    expect(() =>
      validerPayloadIdToken({ ...base, ...surcharge }, 'client-id-agro', 'nonce-ok'),
    ).toThrow();
  });

  it('signe et vérifie un cookie temporaire sans champ sub et rejette toute altération', () => {
    const valeur = signerValeurCookie(
      {
        type: TYPE_COOKIE_OAUTH,
        state: 's1',
        nonce: 'n1',
        codeVerifier: 'v1',
        action: 'auth',
      },
      SECRET_OAUTH,
    );

    expect(verifierValeurCookie(valeur, SECRET_OAUTH, TYPE_COOKIE_OAUTH)).not.toBeNull();
    // Mauvais type
    expect(verifierValeurCookie(valeur, SECRET_OAUTH, TYPE_COOKIE_PENDING)).toBeNull();
    // Mauvais secret (ex: JWT_SECRET)
    expect(verifierValeurCookie(valeur, SECRET_JWT, TYPE_COOKIE_OAUTH)).toBeNull();
    // Signature altérée
    expect(verifierValeurCookie(`${valeur}x`, SECRET_OAUTH, TYPE_COOKIE_OAUTH)).toBeNull();
    // Expiré
    expect(
      verifierValeurCookie(valeur, SECRET_OAUTH, TYPE_COOKIE_OAUTH, Date.now() + 11 * 60 * 1000),
    ).toBeNull();
    // Malformé
    expect(verifierValeurCookie('invalide', SECRET_OAUTH, TYPE_COOKIE_OAUTH)).toBeNull();
    expect(verifierValeurCookie(undefined, SECRET_OAUTH, TYPE_COOKIE_OAUTH)).toBeNull();
  });

  it('refuse de signer ou accepter un cookie temporaire contenant un champ sub', () => {
    expect(() =>
      signerValeurCookie({ type: TYPE_COOKIE_PENDING, sub: '1' }, SECRET_OAUTH),
    ).toThrow();

    const maintenant = Date.now();
    const corps = Buffer.from(
      JSON.stringify({
        type: TYPE_COOKIE_PENDING,
        sub: '42',
        iat: maintenant,
        exp: maintenant + 60_000,
      }),
      'utf8',
    ).toString('base64url');
    const sig = createHmac('sha256', SECRET_OAUTH).update(corps).digest('base64url');
    expect(verifierValeurCookie(`${corps}.${sig}`, SECRET_OAUTH, TYPE_COOKIE_PENDING)).toBeNull();
  });

  it('refuse OAUTH_COOKIE_SECRET manquant, égal à JWT_SECRET ou trop court en production', () => {
    const cookieRes = { cookie: jest.fn(), clearCookie: jest.fn() } as any;

    const sansSecret = creerCookiesService({ OAUTH_COOKIE_SECRET: '' });
    expect(() =>
      sansSecret.poserCookieOAuth(cookieRes, {
        state: 's',
        nonce: 'n',
        codeVerifier: 'v',
        action: 'auth',
      }),
    ).toThrow(/manquant/);

    const memeSecret = creerCookiesService({ OAUTH_COOKIE_SECRET: SECRET_JWT });
    expect(() =>
      memeSecret.poserCookieOAuth(cookieRes, {
        state: 's',
        nonce: 'n',
        codeVerifier: 'v',
        action: 'auth',
      }),
    ).toThrow(/distinct/);

    process.env.NODE_ENV = 'production';
    const court = creerCookiesService({ OAUTH_COOKIE_SECRET: 'trop-court' });
    expect(() =>
      court.poserCookieOAuth(cookieRes, {
        state: 's',
        nonce: 'n',
        codeVerifier: 'v',
        action: 'auth',
      }),
    ).toThrow(/32 caractères/);
  });

  it('pose et supprime les cookies avec les mêmes attributs Path=/api/auth/google, HttpOnly, SameSite=lax et Secure en prod', () => {
    process.env.NODE_ENV = 'production';
    const cookies = creerCookiesService();
    const res = { cookie: jest.fn(), clearCookie: jest.fn() } as any;

    cookies.poserCookieOAuth(res, {
      state: 's',
      nonce: 'n',
      codeVerifier: 'v',
      action: 'link',
      utilisateurId: 7,
    });
    cookies.effacerCookieOAuth(res);

    expect(res.cookie).toHaveBeenCalledWith(
      'agro_oauth',
      expect.any(String),
      expect.objectContaining({
        httpOnly: true,
        sameSite: 'lax',
        path: '/api/auth/google',
        secure: true,
        maxAge: 10 * 60 * 1000,
      }),
    );
    expect(res.clearCookie).toHaveBeenCalledWith('agro_oauth', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/api/auth/google',
      secure: true,
    });
  });
});
