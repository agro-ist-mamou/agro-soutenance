import { BadRequestException, Inject, Injectable, Logger } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { hacherMotDePasse } from '../utils/mot-de-passe.util';
import { normaliserTelephone } from '../utils/phone.util';
import { ENVOI_CODE } from './envoi-code';
import type { Canal, EnvoiCode } from './envoi-code';
import { dateExpiration, ESSAIS_MAX, genererCode, hacherCode, verifierCode } from './otp.util';

const codeInvalide = () =>
  new BadRequestException({
    statusCode: 400,
    message: 'Données invalides',
    errors: [{ champ: 'code', message: 'Code invalide ou expiré.' }],
  });

// Hash factice : même temps de réponse quand aucun code ne correspond
const hashFactice = hacherCode('000000');

const messageErreur = (e: unknown) => (e instanceof Error ? e.message : 'erreur inconnue');

@Injectable()
export class PasswordService {
  private readonly logger = new Logger(PasswordService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(ENVOI_CODE) private readonly envoi: EnvoiCode,
  ) {}

  // Lancée sans attente par le contrôleur : ne rejette jamais, ne journalise jamais le code
  demander(identifiant: string): void {
    this.traiterDemande(identifiant).catch((e: unknown) => {
      this.logger.error(`Échec du traitement d'une demande de code : ${messageErreur(e)}`);
    });
  }

  async verifier(identifiant: string, code: string): Promise<void> {
    await this.controler(identifiant, code);
  }

  async reinitialiser(identifiant: string, codeSaisi: string, nouveauMotDePasse: string): Promise<void> {
    const { u, code } = await this.controler(identifiant, codeSaisi);
    const motDePasseHash = await hacherMotDePasse(nouveauMotDePasse);

    await this.prisma.$transaction(async (tx) => {
      // Consommation atomique : un seul gagnant si deux requêtes arrivent en même temps
      const consomme = await tx.codeOtp.updateMany({
        where: {
          idCodeOtp: code.idCodeOtp,
          utilise: false,
          tentatives: { lt: ESSAIS_MAX },
          dateExpiration: { gt: new Date() },
        },
        data: { utilise: true },
      });
      if (consomme.count !== 1) throw codeInvalide();

      // Mot de passe et date de modification changent ensemble (révocation des anciennes sessions)
      await tx.utilisateur.update({
        where: { idUtilisateur: u.idUtilisateur },
        data: { motDePasseHash, motDePasseModifieLe: new Date() },
      });
    });
  }

  private async trouverCompte(identifiant: string) {
    if (identifiant.includes('@')) {
      const email = identifiant.toLowerCase();
      const u = await this.prisma.utilisateur.findUnique({ where: { email } });
      return u && { u, canal: 'EMAIL' as Canal, destinataire: email };
    }
    const telephone = normaliserTelephone(identifiant);
    if (!telephone) return null;
    const u = await this.prisma.utilisateur.findUnique({ where: { telephone } });
    return u && { u, canal: 'SMS' as Canal, destinataire: telephone };
  }

  private async traiterDemande(identifiant: string) {
    const compte = await this.trouverCompte(identifiant);
    if (!compte || compte.u.statutCompte !== 'ACTIF') return; // inexistant, suspendu ou banni : aucun envoi

    const code = genererCode();
    const codeHash = await hacherCode(code);

    try {
      // Les anciens codes sont invalidés (même expirés), puis le nouveau est créé
      await this.prisma.$transaction([
        this.prisma.codeOtp.updateMany({
          where: { idUtilisateur: compte.u.idUtilisateur, utilise: false },
          data: { utilise: true },
        }),
        this.prisma.codeOtp.create({
          data: {
            idUtilisateur: compte.u.idUtilisateur,
            codeHash,
            canal: compte.canal,
            dateExpiration: dateExpiration(),
          },
        }),
      ]);
    } catch (e) {
      // Deux demandes simultanées : l'autre a déjà créé le code actif
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') return;
      throw e;
    }

    try {
      await this.envoi.envoyer(compte.canal, compte.destinataire, code);
    } catch (e) {
      this.logger.error(`Échec d'envoi d'un code (${compte.canal}) : ${messageErreur(e)}`);
    }
  }

  private async lireCodeActif(identifiant: string) {
    const compte = await this.trouverCompte(identifiant);
    if (!compte || compte.u.statutCompte !== 'ACTIF') return null;

    const code = await this.prisma.codeOtp.findFirst({
      where: {
        idUtilisateur: compte.u.idUtilisateur,
        utilise: false,
        dateExpiration: { gt: new Date() },
        tentatives: { lt: ESSAIS_MAX },
      },
    });
    return code && { u: compte.u, code };
  }

  // Contrôle un code bien formé. Une erreur compte comme un essai (compteur partagé entre les routes).
  private async controler(identifiant: string, codeSaisi: string) {
    const actif = await this.lireCodeActif(identifiant);

    if (!actif) {
      await verifierCode(await hashFactice, codeSaisi); // égalise le temps de réponse
      throw codeInvalide();
    }
    if (!(await verifierCode(actif.code.codeHash, codeSaisi))) {
      await this.compterEchec(actif.code.idCodeOtp);
      throw codeInvalide();
    }
    return actif;
  }

  private async compterEchec(idCodeOtp: number) {
    // Le compteur ne dépasse jamais ESSAIS_MAX, même avec des requêtes simultanées
    await this.prisma.codeOtp.updateMany({
      where: { idCodeOtp, utilise: false, tentatives: { lt: ESSAIS_MAX } },
      data: { tentatives: { increment: 1 } },
    });
    // Au dernier échec autorisé, le code est invalidé
    await this.prisma.codeOtp.updateMany({
      where: { idCodeOtp, utilise: false, tentatives: { gte: ESSAIS_MAX } },
      data: { utilise: true },
    });
  }
}