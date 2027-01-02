import { Prisma } from '../generated/prisma/client';

export const INCLURE_PROFIL = {
  organisation: { include: { cooperative: true, fournisseur: true, ong: true } },
  agriculteur: true,
  proprietaire: true,
} satisfies Prisma.ProfilInclude;

export type ProfilComplet = Prisma.ProfilGetPayload<{ include: typeof INCLURE_PROFIL }>;

// Objet profil du contrat (section 9.2) : la fiche est choisie d'après le type du profil
export function versProfil(p: ProfilComplet) {
  const o = p.organisation;
  let details: Record<string, unknown> = {};

  if (p.typeProfil === 'AGRICULTEUR') {
    if (p.agriculteur) {
      const { idProfil: _idProfil, tailleExploitation, ...reste } = p.agriculteur;
      details = { ...reste, tailleExploitation: tailleExploitation?.toNumber() ?? null };
    }
  } else {
    const fiche = {
      PROPRIETAIRE: p.proprietaire,
      COOPERATIVE: o?.cooperative,
      FOURNISSEUR: o?.fournisseur,
      ONG: o?.ong,
    }[p.typeProfil];

    if (fiche) {
      const { idProfil: _idProfil, ...reste } = fiche;
      details = reste;
    }
  }

  return {
    id: p.idProfil,
    type: p.typeProfil,
    statut: p.statutProfil,
    dateCreation: p.dateCreation.toISOString().slice(0, 10),
    organisation: o
      ? {
          nom: o.nomOrganisation,
          localisation: o.localisation,
          latitude: o.latitude?.toNumber() ?? null,
          longitude: o.longitude?.toNumber() ?? null,
        }
      : null,
    details,
  };
}