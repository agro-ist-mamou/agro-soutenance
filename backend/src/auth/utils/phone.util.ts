import { parsePhoneNumberFromString } from 'libphonenumber-js/max';

// Retourne le format E.164, ou null si le numéro est invalide
export function normaliserTelephone(valeur: string): string | null {
  const numero = parsePhoneNumberFromString(valeur, { defaultCountry: 'GN', extract: false });
  return numero?.isValid() ? numero.number : null;
}