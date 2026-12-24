import { BadRequestException, ValidationPipe } from '@nestjs/common';

export const validation = new ValidationPipe({
  transform: true, // applique les @Transform
  whitelist: true, // ignore les champs inconnus, ex. role (§4.3)
  exceptionFactory: (erreurs) =>
    new BadRequestException({
      statusCode: 400,
      message: 'Données invalides',
      errors: erreurs.map((e) => ({
        champ: e.property,
        message: Object.values(e.constraints ?? {})[0],
      })),
    }),
});