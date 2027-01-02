import { Transform } from 'class-transformer';
import {
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

// Retirer les espaces extérieurs ; chaîne vide traitée comme absente
const nettoyer = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() || undefined : value;

const aDesCoordonnees = (o: CompleteGoogleDto) =>
  o.latitude != null || o.longitude != null;

export class CompleteGoogleDto {
  @Transform(nettoyer)
  @IsString({ message: 'Le prénom est obligatoire.' })
  @Length(1, 100, {
    message: 'Le prénom doit contenir 1 à 100 caractères.',
  })
  prenom!: string;

  @Transform(nettoyer)
  @IsString({ message: 'Le nom est obligatoire.' })
  @Length(1, 100, {
    message: 'Le nom doit contenir 1 à 100 caractères.',
  })
  nom!: string;

  @Transform(nettoyer)
  @IsString({ message: 'La localisation est obligatoire.' })
  @Length(1, 200, {
    message: 'La localisation doit contenir 1 à 200 caractères.',
  })
  localisation!: string;

  @Transform(nettoyer)
  @IsOptional()
  @IsString({ message: 'Numéro invalide.' })
  telephone?: string;

  @ValidateIf(aDesCoordonnees)
  @IsNumber({}, { message: 'Latitude invalide.' })
  @Min(-90, { message: 'Latitude invalide.' })
  @Max(90, { message: 'Latitude invalide.' })
  latitude?: number;

  @ValidateIf(aDesCoordonnees)
  @IsNumber({}, { message: 'Longitude invalide.' })
  @Min(-180, { message: 'Longitude invalide.' })
  @Max(180, { message: 'Longitude invalide.' })
  longitude?: number;

  @Transform(nettoyer)
  @IsOptional()
  @IsString({ message: 'Langue invalide.' })
  @MaxLength(10, { message: 'Code langue trop long.' })
  codeLangue?: string;
}
