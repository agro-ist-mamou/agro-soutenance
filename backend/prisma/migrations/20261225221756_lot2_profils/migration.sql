-- CreateEnum
CREATE TYPE "type_profil" AS ENUM ('AGRICULTEUR', 'PROPRIETAIRE', 'COOPERATIVE', 'FOURNISSEUR', 'ONG');

-- CreateEnum
CREATE TYPE "statut_profil" AS ENUM ('ACTIF', 'INACTIF');

-- CreateTable
CREATE TABLE "profil" (
    "id_profil" SERIAL NOT NULL,
    "id_utilisateur" INTEGER NOT NULL,
    "type_profil" "type_profil" NOT NULL,
    "statut_profil" "statut_profil" NOT NULL DEFAULT 'ACTIF',
    "date_creation" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "profil_pkey" PRIMARY KEY ("id_profil")
);

-- CreateTable
CREATE TABLE "organisation" (
    "id_profil" INTEGER NOT NULL,
    "nom_organisation" VARCHAR(200) NOT NULL,
    "localisation" VARCHAR(200) NOT NULL,
    "latitude" DECIMAL(10,7),
    "longitude" DECIMAL(10,7),

    CONSTRAINT "organisation_pkey" PRIMARY KEY ("id_profil")
);

-- CreateTable
CREATE TABLE "agriculteur" (
    "id_profil" INTEGER NOT NULL,
    "type_cultures" VARCHAR(200),
    "taille_exploitation" DECIMAL(10,2),
    "pratiques_actuelles" TEXT,
    "type_equipements_recherches" VARCHAR(200),
    "type_sol" VARCHAR(150),

    CONSTRAINT "agriculteur_pkey" PRIMARY KEY ("id_profil")
);

-- CreateTable
CREATE TABLE "proprietaire" (
    "id_profil" INTEGER NOT NULL,
    "type_engins_possedes" VARCHAR(200),
    "zone_service" VARCHAR(200),
    "conditions_location" TEXT,

    CONSTRAINT "proprietaire_pkey" PRIMARY KEY ("id_profil")
);

-- CreateTable
CREATE TABLE "cooperative" (
    "id_profil" INTEGER NOT NULL,
    "nombre_membres" INTEGER,
    "cultures_principales" VARCHAR(200),

    CONSTRAINT "cooperative_pkey" PRIMARY KEY ("id_profil")
);

-- CreateTable
CREATE TABLE "fournisseur" (
    "id_profil" INTEGER NOT NULL,
    "zones_livraison" VARCHAR(200),
    "conditions_livraison" TEXT,
    "type_produits_vendus" VARCHAR(200),

    CONSTRAINT "fournisseur_pkey" PRIMARY KEY ("id_profil")
);

-- CreateTable
CREATE TABLE "ong" (
    "id_profil" INTEGER NOT NULL,
    "type_projets" VARCHAR(200),
    "zones_intervention" VARCHAR(200),
    "objectifs_principaux" TEXT,

    CONSTRAINT "ong_pkey" PRIMARY KEY ("id_profil")
);

-- CreateIndex
CREATE UNIQUE INDEX "profil_id_utilisateur_type_profil_key" ON "profil"("id_utilisateur", "type_profil");

-- AddForeignKey
ALTER TABLE "profil" ADD CONSTRAINT "profil_id_utilisateur_fkey" FOREIGN KEY ("id_utilisateur") REFERENCES "utilisateur"("id_utilisateur") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organisation" ADD CONSTRAINT "organisation_id_profil_fkey" FOREIGN KEY ("id_profil") REFERENCES "profil"("id_profil") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agriculteur" ADD CONSTRAINT "agriculteur_id_profil_fkey" FOREIGN KEY ("id_profil") REFERENCES "profil"("id_profil") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "proprietaire" ADD CONSTRAINT "proprietaire_id_profil_fkey" FOREIGN KEY ("id_profil") REFERENCES "profil"("id_profil") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cooperative" ADD CONSTRAINT "cooperative_id_profil_fkey" FOREIGN KEY ("id_profil") REFERENCES "organisation"("id_profil") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fournisseur" ADD CONSTRAINT "fournisseur_id_profil_fkey" FOREIGN KEY ("id_profil") REFERENCES "organisation"("id_profil") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ong" ADD CONSTRAINT "ong_id_profil_fkey" FOREIGN KEY ("id_profil") REFERENCES "organisation"("id_profil") ON DELETE RESTRICT ON UPDATE CASCADE;
