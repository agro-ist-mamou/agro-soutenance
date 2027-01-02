import { CanActivate, ExecutionContext, HttpException } from '@nestjs/common';
import type { Request } from 'express';
import { normaliserTelephone } from './utils/phone.util';

export class Limite implements CanActivate {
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

  reinitialiser() {
    this.compteurs.clear();
  }
}

// Identifiant normalisé : email en minuscules, téléphone en E.164, sinon valeur brute en minuscules
function identifiantNormalise(req: Request) {
  const saisi = String(req.body?.identifiant ?? '').trim();
  return saisi.includes('@') ? saisi.toLowerCase() : (normaliserTelephone(saisi) ?? saisi.toLowerCase());
}

const parIp = (req: Request) => `${req.ip}`;
const parIpEtIdentifiant = (req: Request) => `${req.ip}|${identifiantNormalise(req)}`;

// Lot 1
export const limiteInscription = new Limite('REGISTER', 20, 60, parIp);
export const limiteConnexion = new Limite('LOGIN', 10, 15, parIpEtIdentifiant);

// Lot 3a (contrat, section 4)
export const limiteForgotIpIdentifiant = new Limite('FORGOT', 5, 15, parIpEtIdentifiant);
export const limiteForgotIdentifiant = new Limite('FORGOT_ID', 10, 60, identifiantNormalise);
export const limiteForgotIp = new Limite('FORGOT_IP', 20, 60, parIp);
export const limiteVerifyOtp = new Limite('VERIFY', 10, 15, parIpEtIdentifiant);
export const limiteReset = new Limite('RESET', 10, 15, parIpEtIdentifiant);

// Lot 3b (contrat, section 6)
export const limiteGoogleStart = new Limite('GOOGLE_START', 30, 15, parIp);
export const limiteGoogleCallback = new Limite('GOOGLE_CALLBACK', 30, 15, parIp);
export const limiteGoogleComplete = new Limite('GOOGLE_COMPLETE', 10, 15, parIp);
