import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AVEC_ORGANISATION, validerDetails } from './dto/champs';
import type { TypeProfilValeur } from './dto/champs';
import { CreateProfilDto } from './dto/create-profil.dto';
import { UpdateProfilDto } from './dto/update-profil.dto';
import { INCLURE_PROFIL, versProfil } from './profil-reponse';

const introuvable = () => new NotFoundException({ statusCode: 404, message: 'Profil introuvable' });

// Identifiant de l'URL : entier positif, sinon 404 (contrat 9.4)
export function lireId(valeur: string): number {
  const id = Number(valeur);
  if (!/^\d+$/.test(valeur) || !Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
    throw introuvable();
  }
  return id;
}

const aDesValeurs = (o: object) => Object.values(o).some((v) => v !== undefined);

@Injectable()
export class ProfilsService {
  constructor(private readonly prisma: PrismaService) {}

  async creer(idUtilisateur: number, dto: CreateProfilDto) {
    const details = { ...(await validerDetails(dto.type, dto.details)) };
    const data = this.construireDonnees(idUtilisateur, dto, details);

    try {
      // Écriture imbriquée : Prisma l'exécute dans une seule transaction
      const profil = await this.prisma.profil.create({ data, include: INCLURE_PROFIL });
      return versProfil(profil);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        // Seule contrainte unique possible ici : (utilisateur, type). On le confirme en base.
        const existe = await this.prisma.profil.findUnique({
          where: { idUtilisateur_typeProfil: { idUtilisateur, typeProfil: dto.type } },
        });
        if (existe) {
          throw new ConflictException({
            statusCode: 409,
            message: 'Profil déjà existant',
            errors: [{ champ: 'type', message: 'Vous avez déjà un profil de ce type.' }],
          });
        }
      }
      throw e;
    }
  }

  async lire(idUtilisateur: number, idProfil: number) {
    return versProfil(await this.trouver(idUtilisateur, idProfil));
  }

  async modifier(idUtilisateur: number, idProfil: number, dto: UpdateProfilDto) {
    const profil = await this.trouver(idUtilisateur, idProfil);
    // Les détails sont validés selon le type lu en base, pas selon le client
    const details = { ...(await validerDetails(profil.typeProfil, dto.details)) };
    const data = this.construireModification(profil.typeProfil, dto, details);

    if (!aDesValeurs(data)) return versProfil(profil); // aucun champ reconnu : inchangé

    const modifie = await this.prisma.profil.update({ where: { idProfil }, data, include: INCLURE_PROFIL });
    return versProfil(modifie);
  }

  // Un profil d'un autre utilisateur est indiscernable d'un profil inexistant (404)
  private async trouver(idUtilisateur: number, idProfil: number) {
    const profil = await this.prisma.profil.findFirst({
      where: { idProfil, idUtilisateur },
      include: INCLURE_PROFIL,
    });
    if (!profil) throw introuvable();
    return profil;
  }

  private organisation(dto: CreateProfilDto) {
    const o = dto.organisation!; // garanti par le DTO pour les types d'organisation
    return {
      nomOrganisation: o.nom,
      localisation: o.localisation,
      latitude: o.latitude ?? null,
      longitude: o.longitude ?? null,
    };
  }

  private construireDonnees(
    idUtilisateur: number,
    dto: CreateProfilDto,
    d: Record<string, unknown>,
  ): Prisma.ProfilUncheckedCreateInput {
    const base = { idUtilisateur, typeProfil: dto.type };

    switch (dto.type) {
      case 'AGRICULTEUR':
        return { ...base, agriculteur: { create: d as Prisma.AgriculteurUncheckedCreateWithoutProfilInput } };
      case 'PROPRIETAIRE':
        return { ...base, proprietaire: { create: d as Prisma.ProprietaireUncheckedCreateWithoutProfilInput } };
      case 'COOPERATIVE':
        return {
          ...base,
          organisation: {
            create: {
              ...this.organisation(dto),
              cooperative: { create: d as Prisma.CooperativeUncheckedCreateWithoutOrganisationInput },
            },
          },
        };
      case 'FOURNISSEUR':
        return {
          ...base,
          organisation: {
            create: {
              ...this.organisation(dto),
              fournisseur: { create: d as Prisma.FournisseurUncheckedCreateWithoutOrganisationInput },
            },
          },
        };
      case 'ONG':
        return {
          ...base,
          organisation: {
            create: {
              ...this.organisation(dto),
              ong: { create: d as Prisma.OngUncheckedCreateWithoutOrganisationInput },
            },
          },
        };
    }
  }

  // Absent (undefined) = inchangé ; null = effacé. Seules les parties à modifier sont incluses.
  private construireModification(
    type: TypeProfilValeur,
    dto: UpdateProfilDto,
    d: Record<string, unknown>,
  ): Prisma.ProfilUncheckedUpdateInput {
    const data: Prisma.ProfilUncheckedUpdateInput = {};
    const o = dto.organisation;

    // organisation: null ou absente, ou profil sans organisation : ignorée
    const org: Prisma.OrganisationUncheckedUpdateWithoutProfilInput =
      o && AVEC_ORGANISATION.includes(type)
        ? { nomOrganisation: o.nom, localisation: o.localisation, latitude: o.latitude, longitude: o.longitude }
        : {};

    switch (type) {
      case 'AGRICULTEUR':
        if (aDesValeurs(d)) data.agriculteur = { update: d as Prisma.AgriculteurUncheckedUpdateWithoutProfilInput };
        break;
      case 'PROPRIETAIRE':
        if (aDesValeurs(d)) data.proprietaire = { update: d as Prisma.ProprietaireUncheckedUpdateWithoutProfilInput };
        break;
      case 'COOPERATIVE':
        if (aDesValeurs(d)) org.cooperative = { update: d as Prisma.CooperativeUncheckedUpdateWithoutOrganisationInput };
        break;
      case 'FOURNISSEUR':
        if (aDesValeurs(d)) org.fournisseur = { update: d as Prisma.FournisseurUncheckedUpdateWithoutOrganisationInput };
        break;
      case 'ONG':
        if (aDesValeurs(d)) org.ong = { update: d as Prisma.OngUncheckedUpdateWithoutOrganisationInput };
        break;
    }

    if (aDesValeurs(org)) data.organisation = { update: org };
    return data;
  }
}