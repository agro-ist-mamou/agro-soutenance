import { Transform } from 'class-transformer';
import { IsString, Length, Matches } from 'class-validator';

const retirerEspaces = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class ForgotDto {
  @Transform(retirerEspaces)
  @IsString({ message: "L'identifiant est obligatoire." })
  @Length(1, 150, { message: "L'identifiant doit contenir 1 à 150 caractères." })
  identifiant!: string;
}

export class VerifyOtpDto extends ForgotDto {
  @IsString({ message: 'Le code est obligatoire.' })
  @Matches(/^\d{6}$/, { message: 'Le code doit contenir 6 chiffres.' })
  code!: string;
}

export class ResetDto extends VerifyOtpDto {
  // Pas de modification des espaces : même règle que l'inscription (8 à 128)
  @IsString({ message: 'Le nouveau mot de passe est obligatoire.' })
  @Length(8, 128, { message: 'Le mot de passe doit contenir 8 à 128 caractères.' })
  nouveauMotDePasse!: string;
}