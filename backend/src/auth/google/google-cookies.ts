import { createHmac, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Response } from 'express';

export const NOM_COOKIE_OAUTH = 'agro_oauth';
export const NOM_COOKIE_PENDING = 'agro_google_pending';
export const CHEMIN_COOKIES_GOOGLE = '/api/auth/google';
export const DUREE_COOKIE_GOOGLE_MS = 10 * 60 * 1000;

export const TYPE_COOKIE_OAUTH = 'agro_oauth_context';
export const TYPE_COOKIE_PENDING = 'agro_google_pending';

export type PayloadOAuth = {
  type: typeof TYPE_COOKIE_OAUTH;
  state: string;
  nonce: string;
  codeVerifier: string;
  action: 'auth' | 'link';
  utilisateurId?: number;
};

export type PayloadPending = {
  type: typeof TYPE_COOKIE_PENDING;
  idGoogle: string;
  email: string;
  prenom: string;
  nom: string;
};

type EnveloppeCookie<T extends Record<string, unknown>> = T & {
  iat: number;
  exp: number;
};

export function optionsCookieGoogle(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    path: CHEMIN_COOKIES_GOOGLE,
    secure: process.env.NODE_ENV === 'production',
  };
}

export function signerValeurCookie(payload: Record<string, unknown>, secret: string, dureeMs = DUREE_COOKIE_GOOGLE_MS): string {
  if ('sub' in payload) {
    throw new Error('Un cookie temporaire OAuth ne doit jamais contenir de champ sub.');
  }
  const maintenant = Date.now();
  const enveloppe: EnveloppeCookie<Record<string, unknown>> = {
    ...payload,
    iat: maintenant,
    exp: maintenant + dureeMs,
  };
  const corps = Buffer.from(JSON.stringify(enveloppe), 'utf8').toString('base64url');
  const signature = createHmac('sha256', secret).update(corps).digest('base64url');
  return `${corps}.${signature}`;
}

export function verifierValeurCookie<T extends Record<string, unknown>>(
  valeur: unknown,
  secret: string,
  typeAttendu: string,
  maintenant = Date.now(),
): EnveloppeCookie<T> | null {
  if (typeof valeur !== 'string') return null;
  const morceaux = valeur.split('.');
  if (morceaux.length !== 2) return null;
  const [corps, signatureRecue] = morceaux;
  if (!corps || !signatureRecue) return null;

  const signatureAttendue = createHmac('sha256', secret).update(corps).digest('base64url');
  const bufRecue = Buffer.from(signatureRecue, 'utf8');
  const bufAttendue = Buffer.from(signatureAttendue, 'utf8');
  if (bufRecue.length !== bufAttendue.length || !timingSafeEqual(bufRecue, bufAttendue)) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(corps, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return null;
  }

  const donnees = parsed as Record<string, unknown>;
  // Défense en profondeur : refuse tout cookie contenant un champ sub ou un type différent
  if ('sub' in donnees || donnees.type !== typeAttendu) {
    return null;
  }
  if (typeof donnees.exp !== 'number' || !Number.isFinite(donnees.exp) || donnees.exp <= maintenant) {
    return null;
  }
  if (typeof donnees.iat !== 'number' || !Number.isFinite(donnees.iat) || donnees.iat <= 0) {
    return null;
  }

  return donnees as EnveloppeCookie<T>;
}

export function comparerEnTempsConstant(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

@Injectable()
export class GoogleCookiesService {
  constructor(private readonly config: ConfigService) {}

  private obtenirSecret(): string {
    const secret = this.config.get<string>('OAUTH_COOKIE_SECRET')?.trim();
    const jwtSecret = this.config.get<string>('JWT_SECRET')?.trim();
    if (!secret) {
      throw new Error('OAUTH_COOKIE_SECRET est manquant.');
    }
    if (jwtSecret && secret === jwtSecret) {
      throw new Error('OAUTH_COOKIE_SECRET doit être distinct de JWT_SECRET.');
    }
    if (process.env.NODE_ENV === 'production' && secret.length < 32) {
      throw new Error('OAUTH_COOKIE_SECRET doit contenir au moins 32 caractères en production.');
    }
    return secret;
  }

  poserCookieOAuth(res: Response, payload: Omit<PayloadOAuth, 'type'>): void {
    const valeur = signerValeurCookie({ ...payload, type: TYPE_COOKIE_OAUTH }, this.obtenirSecret());
    res.cookie(NOM_COOKIE_OAUTH, valeur, {
      ...optionsCookieGoogle(),
      maxAge: DUREE_COOKIE_GOOGLE_MS,
    });
  }

  lireCookieOAuth(valeur: unknown): PayloadOAuth | null {
    let secret: string;
    try {
      secret = this.obtenirSecret();
    } catch {
      return null;
    }
    const data = verifierValeurCookie<PayloadOAuth>(valeur, secret, TYPE_COOKIE_OAUTH);
    if (!data) return null;
    if (
      typeof data.state !== 'string' ||
      !data.state ||
      typeof data.nonce !== 'string' ||
      !data.nonce ||
      typeof data.codeVerifier !== 'string' ||
      !data.codeVerifier ||
      (data.action !== 'auth' && data.action !== 'link')
    ) {
      return null;
    }
    if (data.action === 'link' && (typeof data.utilisateurId !== 'number' || !Number.isSafeInteger(data.utilisateurId) || data.utilisateurId <= 0)) {
      return null;
    }
    return data;
  }

  effacerCookieOAuth(res: Response): void {
    res.clearCookie(NOM_COOKIE_OAUTH, optionsCookieGoogle());
  }

  poserCookiePending(res: Response, payload: Omit<PayloadPending, 'type'>): void {
    const valeur = signerValeurCookie({ ...payload, type: TYPE_COOKIE_PENDING }, this.obtenirSecret());
    res.cookie(NOM_COOKIE_PENDING, valeur, {
      ...optionsCookieGoogle(),
      maxAge: DUREE_COOKIE_GOOGLE_MS,
    });
  }

  lireCookiePending(valeur: unknown): PayloadPending | null {
    let secret: string;
    try {
      secret = this.obtenirSecret();
    } catch {
      return null;
    }
    const data = verifierValeurCookie<PayloadPending>(valeur, secret, TYPE_COOKIE_PENDING);
    if (!data) return null;
    if (
      typeof data.idGoogle !== 'string' ||
      !data.idGoogle ||
      data.idGoogle.length > 255 ||
      typeof data.email !== 'string' ||
      !data.email ||
      data.email.length > 150 ||
      typeof data.prenom !== 'string' ||
      typeof data.nom !== 'string'
    ) {
      return null;
    }
    return data;
  }

  effacerCookiePending(res: Response): void {
    res.clearCookie(NOM_COOKIE_PENDING, optionsCookieGoogle());
  }
}
