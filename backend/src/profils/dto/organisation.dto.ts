import { Transform } from 'class-transformer';
import { IsString, Length, registerDecorator, ValidateIf, ValidationArguments } from 'class-validator';
import { nettoyer } from './champs';

type Coordonnees = { latitude?: number | null; longitude?: number | null };

// Nombre entre min et max, 7 décimales maximum ; absent ou null accepté ici
function Coordonnee(min: number, max: number, nom: string) {
  return (objet: object, propriete: string) =>
    registerDecorator({
      name: 'coordonnee',
      target: objet.constructor,
      propertyName: propriete,
      options: { message: `${nom} invalide.` },
      validator: {
        validate(valeur: unknown) {
          if (valeur === undefined || valeur === null) return true;
          return (
            typeof valeur === 'number' &&
            Number.isFinite(valeur) &&
            valeur >= min &&
            valeur <= max &&
            Number(valeur.toFixed(7)) === valeur
          );
        },
      },
    });
}

// Latitude et longitude ensemble (contrat 3 et 4), placé sur latitude seulement
// create : les deux renseignées, ou aucune (null = absent)
// update : les deux envoyées (nombres, ou deux null pour effacer), ou aucune
function Ensemble(mode: 'create' | 'update') {
  return (objet: object, propriete: string) =>
    registerDecorator({
      name: 'coordonneesEnsemble',
      target: objet.constructor,
      propertyName: propriete,
      options: { message: 'Latitude et longitude doivent être renseignées ensemble.' },
      validator: {
        validate(_valeur: unknown, args: ValidationArguments) {
          const { latitude, longitude } = args.object as Coordonnees;
          if (mode === 'create') return (latitude == null) === (longitude == null);
          if (latitude === undefined && longitude === undefined) return true;
          if (latitude === undefined || longitude === undefined) return false;
          return (latitude === null) === (longitude === null);
        },
      },
    });
}

// POST : nom et localisation obligatoires
export class OrganisationCreateDto {
  @Transform(nettoyer)
  @IsString({ message: "Le nom de l'organisation est obligatoire." })
  @Length(1, 200, { message: "Le nom de l'organisation doit contenir 1 à 200 caractères." })
  nom!: string;

  @Transform(nettoyer)
  @IsString({ message: 'La localisation est obligatoire.' })
  @Length(1, 200, { message: 'La localisation doit contenir 1 à 200 caractères.' })
  localisation!: string;

  @Coordonnee(-90, 90, 'Latitude')
  @Ensemble('create')
  latitude?: number | null;

  @Coordonnee(-180, 180, 'Longitude')
  longitude?: number | null;
}

// PATCH : absent = inchangé ; null ou vide = 400 pour les champs obligatoires
export class OrganisationUpdateDto {
  @ValidateIf((o: OrganisationUpdateDto) => o.nom !== undefined)
  @Transform(nettoyer)
  @IsString({ message: "Le nom de l'organisation est obligatoire." })
  @Length(1, 200, { message: "Le nom de l'organisation doit contenir 1 à 200 caractères." })
  nom?: string;

  @ValidateIf((o: OrganisationUpdateDto) => o.localisation !== undefined)
  @Transform(nettoyer)
  @IsString({ message: 'La localisation est obligatoire.' })
  @Length(1, 200, { message: 'La localisation doit contenir 1 à 200 caractères.' })
  localisation?: string;

  @Coordonnee(-90, 90, 'Latitude')
  @Ensemble('update')
  latitude?: number | null;

  @Coordonnee(-180, 180, 'Longitude')
  longitude?: number | null;
}