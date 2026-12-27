import { applyDecorators } from '@nestjs/common';
import { plainToInstance, Transform } from 'class-transformer';
import { IsInt, IsNumber, IsOptional, IsPositive, IsString, Max, MaxLength, Min, validate } from 'class-validator';
import { aplatirErreurs, erreur400 } from '../../common/validation';

export const TYPES_PROFIL = ['AGRICULTEUR', 'PROPRIETAIRE', 'COOPERATIVE', 'FOURNISSEUR', 'ONG'] as const;
export type TypeProfilValeur = (typeof TYPES_PROFIL)[number];
export const AVEC_ORGANISATION: string[] = ['COOPERATIVE', 'FOURNISSEUR', 'ONG'];

// Espaces retirés ; texte vide ou espaces = null (POST : absent, PATCH : effacement)
export const nettoyer = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() || null : value;

export const Texte = (max?: number) =>
  applyDecorators(
    Transform(nettoyer),
    IsOptional(),
    IsString({ message: 'Texte invalide.' }),
    ...(max ? [MaxLength(max, { message: `${max} caractères maximum.` })] : []),
  );

export class AgriculteurDetails {
  @Texte(200) typeCultures?: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Nombre invalide (2 décimales maximum).' })
  @IsPositive({ message: 'La taille doit être supérieure à 0.' })
  @Max(99999999.99, { message: 'Valeur trop grande.' })
  tailleExploitation?: number | null;

  @Texte() pratiquesActuelles?: string | null;
  @Texte(200) typeEquipementsRecherches?: string | null;
  @Texte(150) typeSol?: string | null;
}

export class ProprietaireDetails {
  @Texte(200) typeEnginsPossedes?: string | null;
  @Texte(200) zoneService?: string | null;
  @Texte() conditionsLocation?: string | null;
}

export class CooperativeDetails {
  @IsOptional()
  @IsInt({ message: 'Nombre entier invalide.' })
  @Min(0, { message: 'Le nombre doit être supérieur ou égal à 0.' })
  @Max(2147483647, { message: 'Valeur trop grande.' })
  nombreMembres?: number | null;

  @Texte(200) culturesPrincipales?: string | null;
}

export class FournisseurDetails {
  @Texte(200) zonesLivraison?: string | null;
  @Texte() conditionsLivraison?: string | null;
  @Texte(200) typeProduitsVendus?: string | null;
}

export class OngDetails {
  @Texte(200) typeProjets?: string | null;
  @Texte(200) zonesIntervention?: string | null;
  @Texte() objectifsPrincipaux?: string | null;
}

const DETAILS: Record<TypeProfilValeur, new () => object> = {
  AGRICULTEUR: AgriculteurDetails,
  PROPRIETAIRE: ProprietaireDetails,
  COOPERATIVE: CooperativeDetails,
  FOURNISSEUR: FournisseurDetails,
  ONG: OngDetails,
};

// Valide `details` selon le type du profil.
export async function validerDetails(type: TypeProfilValeur, brut: unknown) {
  // details doit être un objet, jamais un tableau ou une valeur primitive.
  if (
    brut !== null &&
    brut !== undefined &&
    (typeof brut !== 'object' || Array.isArray(brut))
  ) {
    throw erreur400([
      { champ: 'details', message: 'Doit être un objet valide.' },
    ]);
  }

  const instance = plainToInstance(DETAILS[type], brut ?? {});
  const erreurs = await validate(instance, { whitelist: true });

  if (erreurs.length) {
    throw erreur400(aplatirErreurs(erreurs, 'details'));
  }

  return instance;
}