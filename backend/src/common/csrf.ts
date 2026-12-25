import type { NextFunction, Request, Response } from 'express';
import { NOM_COOKIE } from '../auth/cookie';

export const ORIGINE_FRONT = 'http://localhost:5173';
const METHODES = ['POST', 'PUT', 'PATCH', 'DELETE'];

export function controleOrigine(req: Request, res: Response, next: NextFunction) {
  const origine = req.headers.origin;
  const refusee =
    origine !== undefined
      ? origine !== ORIGINE_FRONT
      : req.cookies?.[NOM_COOKIE] !== undefined;

  if (METHODES.includes(req.method) && refusee) {
    res.status(403).json({ statusCode: 403, message: 'Origine non autorisée' });
    return;
  }
  next();
}