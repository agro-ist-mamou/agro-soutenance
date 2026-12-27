import { BadRequestException, ValidationError, ValidationPipe } from '@nestjs/common';

export type ErreurChamp = { champ: string; message: string };

// Aplatit les erreurs imbriquées avec un chemin à points (contrat 9.5)
export function aplatirErreurs(erreurs: ValidationError[], prefixe = ''): ErreurChamp[] {
  return erreurs.flatMap((e) => {
    const champ = prefixe ? `${prefixe}.${e.property}` : e.property;
    const propres = e.constraints ? [{ champ, message: Object.values(e.constraints)[0] }] : [];
    return [...propres, ...aplatirErreurs(e.children ?? [], champ)];
  });
}

export const erreur400 = (errors: ErreurChamp[]) =>
  new BadRequestException({ statusCode: 400, message: 'Données invalides', errors });

export const validation = new ValidationPipe({
  transform: true,
  whitelist: true,
  exceptionFactory: (erreurs) => erreur400(aplatirErreurs(erreurs)),
});