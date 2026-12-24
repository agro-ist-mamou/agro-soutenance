import * as argon2 from 'argon2';

export function hacherMotDePasse(motDePasse: string): Promise<string> {
  return argon2.hash(motDePasse, { type: argon2.argon2id });
}

export function verifierMotDePasse(hash: string, motDePasse: string): Promise<boolean> {
  return argon2.verify(hash, motDePasse);
}