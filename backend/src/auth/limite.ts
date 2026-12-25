import { CanActivate, ExecutionContext, HttpException } from '@nestjs/common';
import type { Request } from 'express';
import { normaliserTelephone } from './utils/phone.util';

class Limite implements CanActivate {
  private compteurs = new Map<string, { nombre: number; fin: number }>();

  constructor(
    private nom: string,
    private max: number,
    private minutes: number,
    private cle: (req: Request) => string,
  ) {}

  canActivate(context: ExecutionContext) {
    // Lues ici : le .env est alors chargé
    const max = Number(process.env[`LIMITE_${this.nom}_MAX`]) || this.max;
    const minutes = Number(process.env[`LIMITE_${this.nom}_MINUTES`]) || this.minutes;

    const cle = this.cle(context.switchToHttp().getRequest<Request>());
    const maintenant = Date.now();
    let compteur = this.compteurs.get(cle);

    if (!compteur || compteur.fin <= maintenant) {
      for (const [k, c] of this.compteurs) if (c.fin <= maintenant) this.compteurs.delete(k);
      compteur = { nombre: 0, fin: maintenant + minutes * 60_000 };
      this.compteurs.set(cle, compteur);
    }

    if (++compteur.nombre > max) {
      throw new HttpException({ statusCode: 429, message: 'Trop de tentatives, réessayez plus tard.' }, 429);
    }
    return true;
  }
}

export const limiteInscription = new Limite('REGISTER', 20, 60, (req) => `${req.ip}`);

export const limiteConnexion = new Limite('LOGIN', 10, 15, (req) => {
  const saisi = String(req.body?.identifiant ?? '').trim();
  const id = saisi.includes('@') ? saisi.toLowerCase() : (normaliserTelephone(saisi) ?? saisi.toLowerCase());
  return `${req.ip}|${id}`;
});