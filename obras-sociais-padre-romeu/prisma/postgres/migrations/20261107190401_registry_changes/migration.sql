-- CreateEnum
CREATE TYPE "ServiceStatus" AS ENUM ('CONFIRMADO', 'PENDENTE', 'ANONIMO');

-- CreateEnum
CREATE TYPE "EnrollmentMode" AS ENUM ('CONTINUOUS', 'ANNUAL', 'FREE_DEMAND', 'MONTHLY_QUOTA');

-- CreateEnum
CREATE TYPE "EnrollmentStatus" AS ENUM ('ATIVO', 'EM_ESPERA', 'SUSPENSO', 'ENCERRADO');

-- CreateEnum
CREATE TYPE "EligibilityResult" AS ENUM ('ELEGIVEL', 'INELEGIVEL', 'PENDENTE');

-- AlterTable
ALTER TABLE "activity" ADD COLUMN     "date_confirmed_at" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "pastoral" ADD COLUMN     "absence_limit_months" INTEGER NOT NULL DEFAULT 3,
ADD COLUMN     "enrollment_mode" "EnrollmentMode" NOT NULL DEFAULT 'CONTINUOUS',
ADD COLUMN     "justification_prevents_loss" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "recipient" ADD COLUMN     "photo_key" VARCHAR(255),
ADD COLUMN     "whatsapp_consent_at" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "service" ADD COLUMN     "delivery_confirmed_at" TIMESTAMP(3),
ADD COLUMN     "delivery_confirmed_by_id" INTEGER,
ADD COLUMN     "status" "ServiceStatus" NOT NULL DEFAULT 'CONFIRMADO';

-- AlterTable
ALTER TABLE "user" ALTER COLUMN "cpf" DROP NOT NULL;

-- CreateTable
CREATE TABLE "eligibility_review" (
    "id" SERIAL NOT NULL,
    "recipient_id" INTEGER NOT NULL,
    "reviewer_id" INTEGER,
    "reviewed_at" DATE NOT NULL,
    "home_visit" BOOLEAN NOT NULL DEFAULT false,
    "result" "EligibilityResult" NOT NULL,
    "observations" TEXT,

    CONSTRAINT "eligibility_review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recipient_enrollment" (
    "id" SERIAL NOT NULL,
    "recipient_id" INTEGER NOT NULL,
    "pastoral_id" INTEGER NOT NULL,
    "status" "EnrollmentStatus" NOT NULL,
    "queue_position" INTEGER,
    "cycle_year" INTEGER NOT NULL DEFAULT 0,
    "enrolled_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status_changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "recipient_enrollment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "absence_justification" (
    "id" SERIAL NOT NULL,
    "enrollment_id" INTEGER NOT NULL,
    "month" DATE NOT NULL,
    "reason" TEXT NOT NULL,
    "registered_by_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "absence_justification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "eligibility_review_recipient_id_reviewed_at_idx" ON "eligibility_review"("recipient_id", "reviewed_at");

-- CreateIndex
CREATE INDEX "recipient_enrollment_pastoral_id_status_queue_position_idx" ON "recipient_enrollment"("pastoral_id", "status", "queue_position");

-- CreateIndex
CREATE UNIQUE INDEX "recipient_enrollment_recipient_id_pastoral_id_cycle_year_key" ON "recipient_enrollment"("recipient_id", "pastoral_id", "cycle_year");

-- CreateIndex
CREATE UNIQUE INDEX "absence_justification_enrollment_id_month_key" ON "absence_justification"("enrollment_id", "month");

-- AddForeignKey
ALTER TABLE "service" ADD CONSTRAINT "service_delivery_confirmed_by_id_fkey" FOREIGN KEY ("delivery_confirmed_by_id") REFERENCES "agent"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "eligibility_review" ADD CONSTRAINT "eligibility_review_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "recipient"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "eligibility_review" ADD CONSTRAINT "eligibility_review_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "agent"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recipient_enrollment" ADD CONSTRAINT "recipient_enrollment_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "recipient"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recipient_enrollment" ADD CONSTRAINT "recipient_enrollment_pastoral_id_fkey" FOREIGN KEY ("pastoral_id") REFERENCES "pastoral"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "absence_justification" ADD CONSTRAINT "absence_justification_enrollment_id_fkey" FOREIGN KEY ("enrollment_id") REFERENCES "recipient_enrollment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "absence_justification" ADD CONSTRAINT "absence_justification_registered_by_id_fkey" FOREIGN KEY ("registered_by_id") REFERENCES "agent"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;
