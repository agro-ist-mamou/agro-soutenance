import { createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CodeChallengeMethod, OAuth2Client } from 'google-auth-library';
import { comparerEnTempsConstant } from './google-cookies';

export type IdentiteGoogleVerifiee = {
  idGoogle: string;
  email: string;
  prenom: string;
  nom: string;
};

export type ContextePkce = {
  state: string;
  nonce: string;
  codeVerifier: string;
  codeChallenge: string;
};

export interface VerifieurGoogleOAuth {
  genererPkce(): ContextePkce;
  construireUrlAutorisation(pkce: ContextePkce): string;
  echangerEtVerifierIdToken(code: string, codeVerifier: string, expectedNonce: string): Promise<IdentiteGoogleVerifiee>;
}

export const VERIFIEUR_GOOGLE = Symbol('VERIFIEUR_GOOGLE');
export const SCOPES_GOOGLE = ['openid', 'email', 'profile'] as const;
const ISSUERS_GOOGLE = new Set(['https://accounts.google.com', 'accounts.google.com']);

export function genererContextePkce(): ContextePkce {
  const state = randomBytes(32).toString('base64url');
  const nonce = randomBytes(32).toString('base64url');
  const codeVerifier = randomBytes(32).toString('base64url');
  const codeChallenge = createHash('sha256').update(codeVerifier).digest('base64url');
  return { state, nonce, codeVerifier, codeChallenge };
}

export function validerPayloadIdToken(
  payload: Record<string, unknown> | undefined,
  expectedAudience: string,
  expectedNonce: string,
  maintenantSec = Math.floor(Date.now() / 1000),
): IdentiteGoogleVerifiee {
  if (!payload) {
    throw new Error('Payload du jeton ID Google manquant.');
  }

  const iss = payload.iss;
  if (typeof iss !== 'string' || !ISSUERS_GOOGLE.has(iss)) {
    throw new Error('Émetteur (issuer) Google invalide.');
  }

  const aud = payload.aud;
  if (aud !== expectedAudience) {
    throw new Error('Audience Google invalide.');
  }

  const exp = payload.exp;
  if (typeof exp !== 'number' || !Number.isFinite(exp) || exp <= maintenantSec) {
    throw new Error('Jeton ID Google expiré.');
  }

  const nonce = payload.nonce;
  if (typeof nonce !== 'string' || !comparerEnTempsConstant(nonce, expectedNonce)) {
    throw new Error('Nonce Google invalide.');
  }

  if (payload.email_verified !== true) {
    throw new Error('Adresse e-mail Google non vérifiée.');
  }

  const sub = payload.sub;
  if (typeof sub !== 'string' || sub.length === 0 || sub.length > 255) {
    throw new Error('Identifiant Google (sub) invalide.');
  }

  const emailBrut = payload.email;
  if (typeof emailBrut !== 'string') {
    throw new Error('Adresse e-mail Google manquante.');
  }
  const email = emailBrut.trim().toLowerCase();
  if (!email || email.length > 150) {
    throw new Error('Adresse e-mail Google invalide.');
  }

  const prenom = typeof payload.given_name === 'string' ? payload.given_name.trim().slice(0, 100) : '';
  const nom = typeof payload.family_name === 'string' ? payload.family_name.trim().slice(0, 100) : '';

  return { idGoogle: sub, email, prenom, nom };
}

@Injectable()
export class GoogleOAuthClientService implements VerifieurGoogleOAuth {
  constructor(private readonly config: ConfigService) {}

  private obtenirConfigGoogle() {
    const clientId = this.config.get<string>('GOOGLE_CLIENT_ID')?.trim();
    const clientSecret = this.config.get<string>('GOOGLE_CLIENT_SECRET')?.trim();
    const redirectUri = this.config.get<string>('GOOGLE_REDIRECT_URI')?.trim();
    if (!clientId || !clientSecret || !redirectUri) {
      throw new Error('Configuration Google OAuth incomplète (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI).');
    }
    return { clientId, clientSecret, redirectUri };
  }

  private creerClient() {
    const { clientId, clientSecret, redirectUri } = this.obtenirConfigGoogle();
    return {
      clientId,
      redirectUri,
      client: new OAuth2Client(clientId, clientSecret, redirectUri),
    };
  }

  genererPkce(): ContextePkce {
    return genererContextePkce();
  }

  construireUrlAutorisation(pkce: ContextePkce): string {
    const { client, redirectUri } = this.creerClient();
    return client.generateAuthUrl({
      access_type: 'online',
      scope: [...SCOPES_GOOGLE],
      state: pkce.state,
      nonce: pkce.nonce,
      code_challenge: pkce.codeChallenge,
      code_challenge_method: CodeChallengeMethod.S256,
      redirect_uri: redirectUri,
      include_granted_scopes: false,
    });
  }

  async echangerEtVerifierIdToken(
    code: string,
    codeVerifier: string,
    expectedNonce: string,
  ): Promise<IdentiteGoogleVerifiee> {
    const { client, clientId, redirectUri } = this.creerClient();
    const { tokens } = await client.getToken({
      code,
      codeVerifier,
      redirect_uri: redirectUri,
    });

    if (!tokens.id_token) {
      throw new Error('Jeton ID absent de la réponse Google.');
    }

    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: clientId,
    });

    // Ne conserve jamais access_token, refresh_token ni id_token
    return validerPayloadIdToken(ticket.getPayload() as Record<string, unknown> | undefined, clientId, expectedNonce);
  }
}
