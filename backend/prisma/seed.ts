import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { hacherMotDePasse } from '../src/auth/utils/mot-de-passe.util';
import { PrismaClient } from '../src/generated/prisma/client';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL manquante dans .env');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

function lire(nom: string): string {
  const valeur = process.env[nom]?.trim();
  if (!valeur) throw new Error(`Variable ${nom} manquante dans .env`);
  return valeur;
}

async function main() {
  const langue = await prisma.langue.upsert({
    where: { codeLangue: 'fr' },
    update: {},
    create: { codeLangue: 'fr', nomLangue: 'Français', supportVocal: false, actif: true },
  });

  const email = lire('ADMIN_EMAIL').toLowerCase();
  const existant = await prisma.utilisateur.findUnique({ where: { email } });

  if (existant) {
    // Jamais de promotion silencieuse
    if (existant.roleCompte !== 'ADMIN') {
      throw new Error(`Le compte ${email} existe déjà sans le rôle ADMIN. Change ADMIN_EMAIL.`);
    }
    console.log('Administrateur déjà présent, aucune modification.');
    return;
  }

  const motDePasse = process.env.ADMIN_MOT_DE_PASSE ?? ''; // jamais de trim
  if (motDePasse.length < 8 || motDePasse.length > 128) {
    throw new Error('ADMIN_MOT_DE_PASSE doit contenir 8 à 128 caractères');
  }

  await prisma.utilisateur.create({
    data: {
      email,
      nom: lire('ADMIN_NOM'),
      prenom: lire('ADMIN_PRENOM'),
      localisation: lire('ADMIN_LOCALISATION'),
      motDePasseHash: await hacherMotDePasse(motDePasse),
      roleCompte: 'ADMIN', // sinon la valeur par défaut serait USER
      idLangue: langue.idLangue,
    },
  });
  console.log('Administrateur créé.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());