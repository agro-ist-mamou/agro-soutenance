-- CreateEnum
CREATE TYPE "role_compte" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "statut_compte" AS ENUM ('ACTIF', 'SUSPENDU', 'BANNI');

-- CreateTable
CREATE TABLE "langue" (
    "id_langue" SERIAL NOT NULL,
    "code_langue" VARCHAR(10) NOT NULL,
    "nom_langue" VARCHAR(100) NOT NULL,
    "support_vocal" BOOLEAN NOT NULL,
    "actif" BOOLEAN NOT NULL,

    CONSTRAINT "langue_pkey" PRIMARY KEY ("id_langue")
);

-- CreateTable
CREATE TABLE "utilisateur" (
    "id_utilisateur" SERIAL NOT NULL,
    "id_langue" INTEGER NOT NULL,
    "nom" VARCHAR(100) NOT NULL,
    "prenom" VARCHAR(100) NOT NULL,
    "email" VARCHAR(150),
    "telephone" VARCHAR(20),
    "mot_de_passe_hash" VARCHAR(255) NOT NULL,
    "localisation" VARCHAR(200) NOT NULL,
    "latitude" DECIMAL(10,7),
    "longitude" DECIMAL(10,7),
    "role_compte" "role_compte" NOT NULL DEFAULT 'USER',
    "statut_compte" "statut_compte" NOT NULL DEFAULT 'ACTIF',
    "date_inscription" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "photo_profil" VARCHAR(255),

    CONSTRAINT "utilisateur_pkey" PRIMARY KEY ("id_utilisateur")
);

-- CreateIndex
CREATE UNIQUE INDEX "langue_code_langue_key" ON "langue"("code_langue");

-- CreateIndex
CREATE UNIQUE INDEX "utilisateur_email_key" ON "utilisateur"("email");

-- CreateIndex
CREATE UNIQUE INDEX "utilisateur_telephone_key" ON "utilisateur"("telephone");

-- AddForeignKey
ALTER TABLE "utilisateur" ADD CONSTRAINT "utilisateur_id_langue_fkey" FOREIGN KEY ("id_langue") REFERENCES "langue"("id_langue") ON DELETE RESTRICT ON UPDATE CASCADE;
-- Vérifier qu'au moins un moyen de contact est renseigné
ALTER TABLE "utilisateur"
ADD CONSTRAINT "chk_utilisateur_contact"
CHECK ("email" IS NOT NULL OR "telephone" IS NOT NULL);

-- Vérifier que latitude et longitude sont renseignées ensemble
ALTER TABLE "utilisateur"
ADD CONSTRAINT "chk_utilisateur_gps_paire"
CHECK (("latitude" IS NULL) = ("longitude" IS NULL));

-- Vérifier les limites géographiques des coordonnées GPS
ALTER TABLE "utilisateur"
ADD CONSTRAINT "chk_utilisateur_gps_bornes"
CHECK (
    "latitude" BETWEEN -90 AND 90
    AND "longitude" BETWEEN -180 AND 180
);