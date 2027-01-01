import { randomInt } from 'node:crypto';
import { hacherMotDePasse, verifierMotDePasse } from '../utils/mot-de-passe.util';

export const DUREE_VALIDITE_MIN = 10;
export const ESSAIS_MAX = 5;

// Code à 6 chiffres, zéros initiaux conservés (générateur cryptographique)
export const genererCode = () => String(randomInt(0, 1_000_000)).padStart(6, '0');

export const dateExpiration = () => new Date(Date.now() + DUREE_VALIDITE_MIN * 60_000);

// Même Argon2 que les mots de passe : jamais de code en clair en base
export const hacherCode = (code: string) => hacherMotDePasse(code);
export const verifierCode = (hash: string, code: string) => verifierMotDePasse(hash, code);