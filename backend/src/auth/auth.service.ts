import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { hacherMotDePasse, verifierMotDePasse } from './utils/mot-de-passe.util';
import { normaliserTelephone } from './utils/phone.util';
import { INCLURE_UTILISATEUR, versReponse } from './utilisateur-reponse';

const invalide = (champ: string, message: string) =>
  new BadRequestException({ statusCode: 400, message: 'Données invalides', errors: [{ champ, message }] });

// Hash Argon2 factice pour égaliser le temps de réponse des comptes inexistants ou sans mot de passe
const hashFactice = hacherMotDePasse('mot-de-passe-factice-agro-timing-equalization');

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async inscrire(dto: RegisterDto) {
    const { motDePasse, codeLangue, telephone: saisi, ...donnees } = dto;
    if (!donnees.email && !saisi) throw invalide('identifiant', 'Saisissez un email ou un numéro de téléphone.');
    const telephone = saisi ? normaliserTelephone(saisi) : null;
    if (saisi && !telephone) throw invalide('telephone', 'Numéro de téléphone invalide.');
    const langue = await this.prisma.langue.findUnique({ where: { codeLangue: codeLangue ?? 'fr' } });
    if (!langue?.actif) throw invalide('codeLangue', 'Langue inconnue ou inactive.');
    await this.verifierDoublons(donnees.email, telephone);
    try {
      const utilisateur = await this.prisma.utilisateur.create({
        data: {
          ...donnees,
          telephone,
          idLangue: langue.idLangue,
          motDePasseHash: await hacherMotDePasse(motDePasse),
        },
        include: INCLURE_UTILISATEUR,
      });
      return versReponse(utilisateur);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        // Indique le champ en cause ; sinon, 409 quand même (§4.6)
        await this.verifierDoublons(donnees.email, telephone);
        throw new ConflictException({
          statusCode: 409,
          message: 'Compte déjà existant',
          errors: [{ champ: 'identifiant', message: 'Cet identifiant est déjà utilisé.' }],
        });
      }
      throw e;
    }
  }

  async connecter({ identifiant, motDePasse }: LoginDto) {
    const u = await this.trouverParIdentifiant(identifiant);
    // Compte inexistant ou compte Google sans mot de passe : même réponse 401 générique (§2 Lot 3b)
    if (!u || !u.motDePasseHash) {
      await verifierMotDePasse(await hashFactice, motDePasse);
      throw new UnauthorizedException({ statusCode: 401, message: 'Identifiant ou mot de passe incorrect' });
    }
    if (!(await verifierMotDePasse(u.motDePasseHash, motDePasse))) {
      throw new UnauthorizedException({ statusCode: 401, message: 'Identifiant ou mot de passe incorrect' });
    }
    if (u.statutCompte !== 'ACTIF') {
      const etat = u.statutCompte === 'BANNI' ? 'banni' : 'suspendu';
      throw new ForbiddenException({ statusCode: 403, message: `Ce compte est ${etat}` });
    }
    return versReponse(u);
  }

  private async trouverParIdentifiant(identifiant: string) {
    const include = INCLURE_UTILISATEUR;
    if (identifiant.includes('@')) {
      const email = identifiant.toLowerCase();
      return this.prisma.utilisateur.findUnique({ where: { email }, include });
    }
    const telephone = normaliserTelephone(identifiant);
    if (!telephone) return null;
    return this.prisma.utilisateur.findUnique({ where: { telephone }, include });
  }

  private async verifierDoublons(email?: string, telephone?: string | null) {
    const errors: { champ: string; message: string }[] = [];
    if (email && (await this.prisma.utilisateur.findUnique({ where: { email } }))) {
      errors.push({ champ: 'email', message: 'Cet email est déjà utilisé.' });
    }
    if (telephone && (await this.prisma.utilisateur.findUnique({ where: { telephone } }))) {
      errors.push({ champ: 'telephone', message: 'Ce numéro de téléphone est déjà utilisé.' });
    }
    if (errors.length) {
      throw new ConflictException({ statusCode: 409, message: 'Compte déjà existant', errors });
    }
  }
}
