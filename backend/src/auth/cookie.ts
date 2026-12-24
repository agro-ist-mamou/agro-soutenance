import { CookieOptions } from 'express';

export const NOM_COOKIE = 'agro_session';

export const optionsCookie: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
};