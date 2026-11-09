-- CreateEnum
CREATE TYPE "ReferralStatus" AS ENUM ('PENDENTE', 'ATENDIDO', 'CANCELADO');

-- CreateTable
CREATE TABLE "referral" (
    "id" SERIAL NOT NULL,
    "recipient_id" INTEGER NOT NULL,
    "from_pastoral_id" INTEGER NOT NULL,
    "to_pastoral_id" INTEGER NOT NULL,
    "referred_by_id" INTEGER,
    "reason" TEXT,
    "status" "ReferralStatus" NOT NULL DEFAULT 'PENDENTE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMP(3),
    "fulfilled_by_service_id" INTEGER,

    CONSTRAINT "referral_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "referral_to_pastoral_id_status_idx" ON "referral"("to_pastoral_id", "status");

-- CreateIndex
CREATE INDEX "referral_recipient_id_status_idx" ON "referral"("recipient_id", "status");

-- AddForeignKey
ALTER TABLE "referral" ADD CONSTRAINT "referral_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "recipient"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referral" ADD CONSTRAINT "referral_from_pastoral_id_fkey" FOREIGN KEY ("from_pastoral_id") REFERENCES "pastoral"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referral" ADD CONSTRAINT "referral_to_pastoral_id_fkey" FOREIGN KEY ("to_pastoral_id") REFERENCES "pastoral"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referral" ADD CONSTRAINT "referral_referred_by_id_fkey" FOREIGN KEY ("referred_by_id") REFERENCES "agent"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referral" ADD CONSTRAINT "referral_fulfilled_by_service_id_fkey" FOREIGN KEY ("fulfilled_by_service_id") REFERENCES "service"("id") ON DELETE SET NULL ON UPDATE CASCADE;
