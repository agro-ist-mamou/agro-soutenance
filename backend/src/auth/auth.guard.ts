import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request, Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { effacerSessionCookie, NOM_COOKIE } from './cookie';
import { INCLURE_UTILISATEUR } from './utilisateur-reponse';
import type { UtilisateurComplet } from './utilisateur-reponse';

export type RequeteConnectee = Request & { utilisateur: UtilisateurComplet };

const nonConnecte = () => new UnauthorizedException({ statusCode: 401, message: 'Non connecté' });

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<RequeteConnectee>();
    const res = context.switchToHttp().getResponse<Response>();
    const u = await this.verifierEtChargerUtilisateur(req, res);
    req.utilisateur = u;
    return true;
  }

  async verifierEtChargerUtilisateur(req: Request, res: Response): Promise<UtilisateurComplet> {
    const token = req.cookies?.[NOM_COOKIE];
    if (typeof token !== 'string') {
      throw nonConnecte();
    }

    let payload: Record<string, unknown>;
    try {
      payload = await this.jwt.verifyAsync<Record<string, unknown>>(token);
    } catch {
      throw nonConnecte();
    }

    if (Array.isArray(payload) || payload.type !== undefined) {
      throw nonConnecte();
    }

    const { sub, iat } = payload;
    if (typeof sub !== 'string' || typeof iat !== 'number' || !Number.isSafeInteger(iat) || iat <= 0) {
      throw nonConnecte();
    }

    const id = Number(sub);
    if (!Number.isSafeInteger(id) || id <= 0) throw nonConnecte();

    // Statut relu en base à chaque requête (§1.2)
    const u = await this.prisma.utilisateur.findUnique({
      where: { idUtilisateur: id },
      include: INCLURE_UTILISATEUR,
    });
    if (!u) throw nonConnecte();

    // Session émise avant (ou pendant la même seconde que) le dernier changement de mot de passe : refusée
    if (u.motDePasseModifieLe && iat <= Math.floor(u.motDePasseModifieLe.getTime() / 1000)) {
      effacerSessionCookie(res);
      throw nonConnecte();
    }

    if (u.statutCompte !== 'ACTIF') {
      effacerSessionCookie(res);
      const etat = u.statutCompte === 'BANNI' ? 'banni' : 'suspendu';
      throw new ForbiddenException({ statusCode: 403, message: `Ce compte est ${etat}` });
    }

    return u;
  }
}
