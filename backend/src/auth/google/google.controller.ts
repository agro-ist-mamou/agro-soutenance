import {
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  Logger,
  Post,
  Query,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request, Response } from 'express';
import { obtenirOrigineFront } from '../../common/csrf';
import { AuthGuard } from '../auth.guard';
import { ouvrirSessionCookie } from '../cookie';
import {
  limiteGoogleCallback,
  limiteGoogleComplete,
  limiteGoogleStart,
} from '../limite';
import { CompleteGoogleDto } from './dto/complete-google.dto';
import {
  GoogleCookiesService,
  NOM_COOKIE_OAUTH,
  NOM_COOKIE_PENDING,
} from './google-cookies';
import { GoogleService } from './google.service';

const pendingInvalide = () =>
  new UnauthorizedException({
    statusCode: 401,
    message: 'Session Google expirée ou invalide',
  });

@Controller('auth/google')
export class GoogleController {
  private readonly logger = new Logger('GoogleController');

  constructor(
    private readonly google: GoogleService,
    private readonly cookies: GoogleCookiesService,
    private readonly authGuard: AuthGuard,
    private readonly jwt: JwtService,
  ) {}

  @Get('start')
  @UseGuards(limiteGoogleStart)
  async start(
    @Query('action') actionParam: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const action: 'auth' | 'link' = actionParam === 'link' ? 'link' : 'auth';
    let utilisateurId: number | undefined;

    if (action === 'link') {
      // Exige une session AGRO valide pour démarrer une liaison (401 si absente, 403 si suspendu/banni)
      const utilisateur = await this.authGuard.verifierEtChargerUtilisateur(req, res);
      utilisateurId = utilisateur.idUtilisateur;
    }

    try {
      const { url, oauthContext } = this.google.preparerDemarrage(action, utilisateurId);
      this.cookies.poserCookieOAuth(res, oauthContext);
      res.redirect(302, url);
    } catch (e) {
      this.logger.error(`Impossible de démarrer OAuth Google : ${e instanceof Error ? e.message : 'erreur inconnue'}`);
      const cible = action === 'link' ? '/profil?google=erreur' : '/connexion?google=erreur';
      res.redirect(302, `${obtenirOrigineFront()}${cible}`);
    }
  }

  @Get('callback')
  @UseGuards(limiteGoogleCallback)
  async callback(
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Query('error') error: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const oauthContext = this.cookies.lireCookieOAuth(req.cookies?.[NOM_COOKIE_OAUTH]);
    // Le cookie agro_oauth est toujours supprimé au callback, qu'il réussisse ou échoue
    this.cookies.effacerCookieOAuth(res);

    let sessionUserId: number | null = null;
    if (oauthContext?.action === 'link') {
      try {
        const utilisateurActif = await this.authGuard.verifierEtChargerUtilisateur(req, res);
        sessionUserId = utilisateurActif.idUtilisateur;
      } catch {
        sessionUserId = null;
      }
    }

    const resultat = await this.google.traiterCallback({
      code,
      state,
      error,
      oauthContext,
      sessionUserId,
    });

    if (resultat.ouvrirSessionUserId) {
      await ouvrirSessionCookie(res, this.jwt, resultat.ouvrirSessionUserId);
    }

    if (resultat.pending) {
      this.cookies.poserCookiePending(res, resultat.pending);
    }

    res.redirect(302, `${obtenirOrigineFront()}${resultat.redirect}`);
  }

  @Get('pending')
  pending(@Req() req: Request) {
    const data = this.cookies.lireCookiePending(req.cookies?.[NOM_COOKIE_PENDING]);
    if (!data) {
      throw pendingInvalide();
    }
    return this.google.lireEnAttente(data);
  }

  @Post('complete')
  @HttpCode(201)
  @UseGuards(limiteGoogleComplete)
  async complete(
    @Body() dto: CompleteGoogleDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const data = this.cookies.lireCookiePending(req.cookies?.[NOM_COOKIE_PENDING]);
    if (!data) {
      throw pendingInvalide();
    }

    try {
      const user = await this.google.completerInscription(data, dto);
      await ouvrirSessionCookie(res, this.jwt, user.id);
      this.cookies.effacerCookiePending(res);
      return { user };
    } catch (e) {
      // Si l'identité Google ou l'e-mail est déjà pris (ex. double soumission concurrente),
      // supprime le cookie temporaire ; sinon (erreur de validation ou téléphone déjà utilisé), le conserve.
      if (e instanceof ConflictException) {
        const corps = e.getResponse() as { errors?: { champ?: string }[] };
        const conflitTerminal = (corps?.errors ?? []).some(
          (err) => err.champ === 'google' || err.champ === 'email',
        );
        if (conflitTerminal) {
          this.cookies.effacerCookiePending(res);
        }
      }
      throw e;
    }
  }
}
