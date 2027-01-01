-- CreateEnum
CREATE TYPE "canal_otp" AS ENUM ('EMAIL', 'SMS');

-- AlterTable
ALTER TABLE "utilisateur" ADD COLUMN     "mot_de_passe_modifie_le" TIMESTAMPTZ(3);

-- CreateTable
CREATE TABLE "code_otp" (
    "id_code_otp" SERIAL NOT NULL,
    "id_utilisateur" INTEGER NOT NULL,
    "code_hash" VARCHAR(255) NOT NULL,
    "canal" "canal_otp" NOT NULL,
    "date_creation" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "date_expiration" TIMESTAMPTZ(3) NOT NULL,
    "tentatives" INTEGER NOT NULL DEFAULT 0,
    "utilise" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "code_otp_pkey" PRIMARY KEY ("id_code_otp")
);

-- AddForeignKey
ALTER TABLE "code_otp" ADD CONSTRAINT "code_otp_id_utilisateur_fkey" FOREIGN KEY ("id_utilisateur") REFERENCES "utilisateur"("id_utilisateur") ON DELETE RESTRICT ON UPDATE CASCADE;
-- Un seul code actif (non utilisé) par utilisateur (contrat 3a, §5.2)
CREATE UNIQUE INDEX "code_otp_un_seul_actif" ON "code_otp" ("id_utilisateur") WHERE "utilise" = false;

-- Le compteur d'essais ne dépasse jamais 5 (contrat 3a, §2.3 et §7)
ALTER TABLE "code_otp" ADD CONSTRAINT "chk_code_otp_tentatives" CHECK ("tentatives" BETWEEN 0 AND 5);