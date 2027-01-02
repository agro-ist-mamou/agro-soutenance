-- CreateEnum
CREATE TYPE "fournisseur_externe" AS ENUM ('GOOGLE');

-- AlterTable
ALTER TABLE "utilisateur" ALTER COLUMN "mot_de_passe_hash" DROP NOT NULL;

-- CreateTable
CREATE TABLE "compte_externe" (
    "id_compte_externe" SERIAL NOT NULL,
    "id_utilisateur" INTEGER NOT NULL,
    "fournisseur" "fournisseur_externe" NOT NULL,
    "identifiant_externe" VARCHAR(255) NOT NULL,
    "email_externe" VARCHAR(150),
    "date_liaison" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "compte_externe_pkey" PRIMARY KEY ("id_compte_externe")
);

-- CreateIndex
CREATE UNIQUE INDEX "compte_externe_fournisseur_identifiant_externe_key" ON "compte_externe"("fournisseur", "identifiant_externe");

-- CreateIndex
CREATE UNIQUE INDEX "compte_externe_id_utilisateur_fournisseur_key" ON "compte_externe"("id_utilisateur", "fournisseur");

-- AddForeignKey
ALTER TABLE "compte_externe" ADD CONSTRAINT "compte_externe_id_utilisateur_fkey" FOREIGN KEY ("id_utilisateur") REFERENCES "utilisateur"("id_utilisateur") ON DELETE RESTRICT ON UPDATE CASCADE;
