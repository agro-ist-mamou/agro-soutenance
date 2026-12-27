import { Prisma } from '../generated/prisma/client';

// Utilisateur + langue + profils actifs (contrat 9.6)
export const INCLURE_UTILISATEUR = {
  langue: true,
  profils: {
    where: { statutProfil: 'ACTIF' },
    orderBy: { idProfil: 'asc' },
    include: { organisation: true },
  },
} satisfies Prisma.UtilisateurInclude;

export type UtilisateurComplet = Prisma.UtilisateurGetPayload<{ include: typeof INCLURE_UTILISATEUR }>;

export function versReponse(u: UtilisateurComplet) {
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
    profils: u.profils.map((p) => ({
      id: p.idProfil,
      type: p.typeProfil,
      nomOrganisation: p.organisation?.nomOrganisation ?? null,
    })),
  };
}