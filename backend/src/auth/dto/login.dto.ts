import { Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';

export class LoginDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: "L'identifiant est obligatoire." })
  @Length(1, 150, { message: "L'identifiant doit contenir 1 à 150 caractères." })
  identifiant!: string;

  @IsString({ message: 'Le mot de passe est obligatoire.' })
  @Length(1, 128, { message: 'Le mot de passe doit contenir 1 à 128 caractères.' })
  motDePasse!: string;
}