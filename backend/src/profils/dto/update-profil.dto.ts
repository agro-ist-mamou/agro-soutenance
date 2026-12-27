import { Type } from 'class-transformer';
import { IsObject, IsOptional, ValidateNested } from 'class-validator';
import { OrganisationUpdateDto } from './organisation.dto';

export class UpdateProfilDto {
  // null ou absent : ignoré par le service (profil inchangé)
  @IsOptional()
  @IsObject({ message: "L'organisation doit être un objet valide." })
  @Type(() => OrganisationUpdateDto)
  @ValidateNested()
  organisation?: OrganisationUpdateDto;

  // Type du profil lu en base : validé par validerDetails() dans le service
  @IsOptional()
  @IsObject({ message: 'Les détails sont invalides.' })
  details?: Record<string, unknown>;
}