import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { INCLURE_UTILISATEUR, versReponse } from '../utilisateur-reponse';
import { normaliserTelephone } from '../utils/phone.util';
import { CompleteGoogleDto } from './dto/complete-google.dto';
import {
  comparerEnTempsConstant,
  PayloadOAuth,
  PayloadPending,
} from './google-cookies';
import { VERIFIEUR_GOOGLE } from './google-verifier';
import type { VerifieurGoogleOAuth } from './google-verifier';

export type ResultatCallbackGoogle =
  | { redirect: string; ouvrirSessionUserId?: number; pending?: Omit<PayloadPending, 'type'> };

const invalide = (champ: string, message: string) =>
  new BadRequestException({ statusCode: 400, message: 'Données invalides', errors: [{ champ, message }] });

@Injectable()
export class GoogleService {
  private readonly logger = new Logger('GoogleService');

  constructor(
    private readonly prisma: PrismaService,
    @Inject(VERIFIEUR_GOOGLE) private readonly verifieur: VerifieurGoogleOAuth,
  ) {}

  preparerDemarrage(action: 'auth' | 'link', utilisateurId?: number) {
    const pkce = this.verifieur.genererPkce();
    const url = this.verifieur.construireUrlAutorisation(pkce);
    const oauthContext: Omit<PayloadOAuth, 'type'> = {
      state: pkce.state,
      nonce: pkce.nonce,
      codeVerifier: pkce.codeVerifier,
      action,
      ...(action === 'link' ? { utilisateurId } : {}),
    };
    return { url, oauthContext };
  }

  async traiterCallback(params: {
    code?: string;
    state?: string;
    error?: string;
    oauthContext: PayloadOAuth | null;
    sessionUserId?: number | null;
  }): Promise<ResultatCallbackGoogle> {
    const { code, state, error, oauthContext, sessionUserId } = params;
    const estLiaison = oauthContext?.action === 'link';
    const redirectErreur = estLiaison ? '/profil?google=erreur' : '/connexion?google=erreur';

    if (error) {
      if (error === 'access_denied' && !estLiaison) {
        return { redirect: '/connexion?google=annule' };
      }
      return { redirect: redirectErreur };
    }

    if (!oauthContext || typeof code !== 'string' || !code || typeof state !== 'string' || !state) {
      return { redirect: redirectErreur };
    }

    if (!comparerEnTempsConstant(state, oauthContext.state)) {
      return { redirect: redirectErreur };
    }

    let identite;
    try {
      identite = await this.verifieur.echangerEtVerifierIdToken(
        code,
        oauthContext.codeVerifier,
        oauthContext.nonce,
      );
    } catch (e) {
      this.logger.warn(`Échec de vérification OAuth Google : ${e instanceof Error ? e.message : 'erreur inconnue'}`);
      return { redirect: redirectErreur };
    }

    // Scénario 4 : liaison d'un compte existant (session active exigée et identique à celle du démarrage)
    if (estLiaison) {
      if (
        !oauthContext.utilisateurId ||
        !sessionUserId ||
        sessionUserId !== oauthContext.utilisateurId
      ) {
        return { redirect: '/profil?google=erreur' };
      }
      return this.lierCompteExistant(oauthContext.utilisateurId, identite.idGoogle, identite.email);
    }

    // Scénario 1 : identité Google déjà liée
    const compteExterne = await this.prisma.compteExterne.findUnique({
      where: {
        fournisseur_identifiantExterne: {
          fournisseur: 'GOOGLE',
          identifiantExterne: identite.idGoogle,
        },
      },
      include: { utilisateur: true },
    });

    if (compteExterne) {
      const statut = compteExterne.utilisateur.statutCompte;
      if (statut === 'SUSPENDU') {
        return { redirect: '/connexion?google=suspendu' };
      }
      if (statut === 'BANNI') {
        return { redirect: '/connexion?google=banni' };
      }
      return {
        redirect: '/',
        ouvrirSessionUserId: compteExterne.utilisateur.idUtilisateur,
      };
    }

    // Scénario 2 : e-mail déjà utilisé par un compte AGRO non lié (jamais de liaison automatique)
    const existantParEmail = await this.prisma.utilisateur.findUnique({
      where: { email: identite.email },
      select: { idUtilisateur: true },
    });
    if (existantParEmail) {
      return { redirect: '/connexion?google=compte-existant' };
    }

    // Scénario 3 : nouvelle identité Google → état temporaire vérifié puis complétion sur /inscription/google
    return {
      redirect: '/inscription/google',
      pending: {
        idGoogle: identite.idGoogle,
        email: identite.email,
        prenom: identite.prenom,
        nom: identite.nom,
      },
    };
  }

  private async lierCompteExistant(
    idUtilisateur: number,
    idGoogle: string,
    emailGoogle: string,
  ): Promise<ResultatCallbackGoogle> {
    const utilisateur = await this.prisma.utilisateur.findUnique({
      where: { idUtilisateur },
      select: { idUtilisateur: true, statutCompte: true },
    });
    if (!utilisateur || utilisateur.statutCompte !== 'ACTIF') {
      return { redirect: '/profil?google=erreur' };
    }

    const existantGoogle = await this.prisma.compteExterne.findUnique({
      where: {
        fournisseur_identifiantExterne: {
          fournisseur: 'GOOGLE',
          identifiantExterne: idGoogle,
        },
      },
    });

    if (existantGoogle) {
      if (existantGoogle.idUtilisateur !== idUtilisateur) {
        return { redirect: '/profil?google=deja-lie' };
      }
      return { redirect: '/profil?google=lie' };
    }

    const existantUtilisateur = await this.prisma.compteExterne.findUnique({
      where: {
        idUtilisateur_fournisseur: {
          idUtilisateur,
          fournisseur: 'GOOGLE',
        },
      },
    });
    if (existantUtilisateur) {
      return { redirect: '/profil?google=erreur' };
    }

    try {
      await this.prisma.compteExterne.create({
        data: {
          idUtilisateur,
          fournisseur: 'GOOGLE',
          identifiantExterne: idGoogle,
          emailExterne: emailGoogle,
        },
      });
      return { redirect: '/profil?google=lie' };
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        const verification = await this.prisma.compteExterne.findUnique({
          where: {
            fournisseur_identifiantExterne: {
              fournisseur: 'GOOGLE',
              identifiantExterne: idGoogle,
            },
          },
        });
        if (verification && verification.idUtilisateur !== idUtilisateur) {
          return { redirect: '/profil?google=deja-lie' };
        }
        if (verification && verification.idUtilisateur === idUtilisateur) {
          return { redirect: '/profil?google=lie' };
        }
        return { redirect: '/profil?google=erreur' };
      }
      throw e;
    }
  }

  lireEnAttente(pending: PayloadPending) {
    return {
      prenom: pending.prenom,
      nom: pending.nom,
      email: pending.email,
    };
  }

  async completerInscription(pending: PayloadPending, dto: CompleteGoogleDto) {
    const aLat = dto.latitude != null;
    const aLng = dto.longitude != null;
    if (aLat !== aLng) {
      throw invalide('latitude', 'La latitude et la longitude doivent être renseignées ensemble.');
    }

    const telephone = dto.telephone ? normaliserTelephone(dto.telephone) : null;
    if (dto.telephone && !telephone) {
      throw invalide('telephone', 'Numéro de téléphone invalide.');
    }

    const langue = await this.prisma.langue.findUnique({
      where: { codeLangue: dto.codeLangue ?? 'fr' },
    });
    if (!langue?.actif) {
      throw invalide('codeLangue', 'Langue inconnue ou inactive.');
    }

    await this.verifierDoublons(pending.idGoogle, pending.email, telephone);

    try {
      const utilisateur = await this.prisma.$transaction(async (tx) => {
        const cree = await tx.utilisateur.create({
          data: {
            nom: dto.nom,
            prenom: dto.prenom,
            email: pending.email,
            telephone,
            motDePasseHash: null,
            localisation: dto.localisation,
            latitude: dto.latitude ?? null,
            longitude: dto.longitude ?? null,
            idLangue: langue.idLangue,
            roleCompte: 'USER',
            statutCompte: 'ACTIF',
          },
        });

        await tx.compteExterne.create({
          data: {
            idUtilisateur: cree.idUtilisateur,
            fournisseur: 'GOOGLE',
            identifiantExterne: pending.idGoogle,
            emailExterne: pending.email,
          },
        });

        return tx.utilisateur.findUniqueOrThrow({
          where: { idUtilisateur: cree.idUtilisateur },
          include: INCLURE_UTILISATEUR,
        });
      });

      return versReponse(utilisateur);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        await this.verifierDoublons(pending.idGoogle, pending.email, telephone);
        throw new ConflictException({
          statusCode: 409,
          message: 'Compte déjà existant',
          errors: [{ champ: 'google', message: 'Ce compte Google est déjà inscrit.' }],
        });
      }
      throw e;
    }
  }

  private async verifierDoublons(idGoogle: string, email: string, telephone: string | null) {
    const errors: { champ: string; message: string }[] = [];

    const googleExistant = await this.prisma.compteExterne.findUnique({
      where: {
        fournisseur_identifiantExterne: {
          fournisseur: 'GOOGLE',
          identifiantExterne: idGoogle,
        },
      },
      select: { idCompteExterne: true },
    });
    if (googleExistant) {
      errors.push({ champ: 'google', message: 'Cette identité Google est déjà inscrite.' });
    }

    const emailExistant = await this.prisma.utilisateur.findUnique({
      where: { email },
      select: { idUtilisateur: true },
    });
    if (emailExistant) {
      errors.push({ champ: 'email', message: 'Cet email est déjà utilisé.' });
    }

    if (telephone) {
      const telExistant = await this.prisma.utilisateur.findUnique({
        where: { telephone },
        select: { idUtilisateur: true },
      });
      if (telExistant) {
        errors.push({ champ: 'telephone', message: 'Ce numéro de téléphone est déjà utilisé.' });
      }
    }

    if (errors.length) {
      throw new ConflictException({
        statusCode: 409,
        message: 'Compte déjà existant',
        errors,
      });
    }
  }
}
