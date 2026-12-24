import { Langue, Utilisateur } from '../generated/prisma/client';

export function versReponse(u: Utilisateur & { langue: Langue }) {
  return {
    id: u.idUtilisateur,
    nom: u.nom,
    prenom: u.prenom,
    email: u.email,
    telephone: u.telephone,
    localisation: u.localisation,
    latitude: u.latitude?.toNumber() ?? null,
    longitude: u.longitude?.toNumber() ?? null,
    codeLangue: u.langue.codeLangue,
    role: u.roleCompte,
    dateInscription: u.dateInscription.toISOString().slice(0, 10),
  };
}