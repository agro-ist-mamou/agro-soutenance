import { Type } from 'class-transformer';
import { IsDefined, IsIn, IsObject, IsOptional, ValidateIf, ValidateNested } from 'class-validator';
import { AVEC_ORGANISATION, TYPES_PROFIL } from './champs';
import type { TypeProfilValeur } from './champs';import { OrganisationCreateDto } from './organisation.dto';

export class CreateProfilDto {
  @IsIn(TYPES_PROFIL, { message: 'Type de profil invalide.' })
  type!: TypeProfilValeur;

  // Obligatoire pour COOPERATIVE, FOURNISSEUR, ONG ; ignorée sinon
  @ValidateIf((o: CreateProfilDto) => AVEC_ORGANISATION.includes(o.type))
  @IsDefined({ message: "L'organisation est obligatoire (objet attendu)." })
  @IsObject({ message: "L'organisation est obligatoire (objet attendu)." })
  @Type(() => OrganisationCreateDto)
  @ValidateNested()
  organisation?: OrganisationCreateDto;

  // Validé selon le type par validerDetails() dans le service
  @IsOptional()
  @IsObject({ message: 'Les détails sont invalides.' })
  details?: Record<string, unknown>;
}