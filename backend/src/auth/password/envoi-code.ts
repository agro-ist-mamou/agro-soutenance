import { Logger } from '@nestjs/common';

export type Canal = 'EMAIL' | 'SMS';

export interface EnvoiCode {
  envoyer(canal: Canal, destinataire: string, code: string): Promise<void>;
}

export const ENVOI_CODE = Symbol('ENVOI_CODE');

// Développement uniquement : le code s'affiche dans le terminal du Back-end
export class FauxEnvoiCode implements EnvoiCode {
  private readonly logger = new Logger('FauxEnvoiCode');

  envoyer(canal: Canal, destinataire: string, code: string) {
    this.logger.warn(`[DEV] Code ${code} pour ${destinataire} (${canal})`);
    return Promise.resolve();
  }
}

// En production, l'application refuse de démarrer tant qu'aucun fournisseur réel n'est branché
export function choisirEnvoiCode(): EnvoiCode {
  if (process.env.NODE_ENV === 'production') {
    throw new Error("Aucun fournisseur d'envoi de codes configuré : démarrage refusé en production.");
  }
  return new FauxEnvoiCode();
}