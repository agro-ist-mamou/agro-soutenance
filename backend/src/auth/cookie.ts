import type { JwtService } from '@nestjs/jwt';
import type { CookieOptions, Response } from 'express';

export const NOM_COOKIE = 'agro_session';
export const DUREE_SESSION_MS = 7 * 24 * 60 * 60 * 1000;

export const optionsCookie: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
};

export function optionsSessionCookie(): CookieOptions {
  return {
    ...optionsCookie,
    secure: process.env.NODE_ENV === 'production',
  };
}

export async function ouvrirSessionCookie(res: Response, jwt: JwtService, id: number): Promise<void> {
  const jeton = await jwt.signAsync({ sub: String(id) });
  res.cookie(NOM_COOKIE, jeton, {
    ...optionsSessionCookie(),
    maxAge: DUREE_SESSION_MS,
  });
}

export function effacerSessionCookie(res: Response): void {
  res.clearCookie(NOM_COOKIE, optionsSessionCookie());
}
