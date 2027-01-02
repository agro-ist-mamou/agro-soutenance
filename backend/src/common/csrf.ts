import type { NextFunction, Request, Response } from 'express';
import { NOM_COOKIE } from '../auth/cookie';

export function obtenirOrigineFront(): string {
  const brut = process.env.FRONT_URL?.trim();
  return brut ? brut.replace(/\/+$/, '') : 'http://localhost:5173';
}

export const ORIGINE_FRONT = obtenirOrigineFront();

const METHODES = ['POST', 'PUT', 'PATCH', 'DELETE'];

export function controleOrigine(req: Request, res: Response, next: NextFunction) {
  const origineAutorisee = obtenirOrigineFront();
  const origine = req.headers.origin;
  const refusee =
    origine !== undefined
      ? origine !== origineAutorisee
      : req.cookies?.[NOM_COOKIE] !== undefined;

  if (METHODES.includes(req.method) && refusee) {
    res.status(403).json({ statusCode: 403, message: 'Origine non autorisée' });
    return;
  }
  next();
}
