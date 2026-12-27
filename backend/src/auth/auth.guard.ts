import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request, Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { NOM_COOKIE, optionsCookie } from './cookie';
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

    let sub: string;
    try {
      ({ sub } = await this.jwt.verifyAsync<{ sub: string }>(req.cookies?.[NOM_COOKIE]));
    } catch {
      throw nonConnecte(); // cookie absent, invalide ou expiré
    }

    const id = Number(sub);
    if (!Number.isSafeInteger(id) || id <= 0) throw nonConnecte();

    // Statut relu en base à chaque requête (§1.2)
    const u = await this.prisma.utilisateur.findUnique({
      where: { idUtilisateur: id },
      include: INCLURE_UTILISATEUR,
    });
    if (!u) throw nonConnecte();

    if (u.statutCompte !== 'ACTIF') {
      context.switchToHttp().getResponse<Response>().clearCookie(NOM_COOKIE, optionsCookie);
      const etat = u.statutCompte === 'BANNI' ? 'banni' : 'suspendu';
      throw new ForbiddenException({ statusCode: 403, message: `Ce compte est ${etat}` });
    }

    req.utilisateur = u;
    return true;
  }
}