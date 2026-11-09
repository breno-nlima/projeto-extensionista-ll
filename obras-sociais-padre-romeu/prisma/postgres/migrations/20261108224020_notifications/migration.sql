-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('ENVIANDO', 'ENVIADO', 'FALHOU');

-- CreateTable
CREATE TABLE "notification_log" (
    "id" SERIAL NOT NULL,
    "activity_id" INTEGER NOT NULL,
    "recipient_id" INTEGER NOT NULL,
    "kind" VARCHAR(10) NOT NULL,
    "status" "NotificationStatus" NOT NULL,
    "error" VARCHAR(255),
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notification_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "notification_log_activity_id_recipient_id_kind_key" ON "notification_log"("activity_id", "recipient_id", "kind");

-- AddForeignKey
ALTER TABLE "notification_log" ADD CONSTRAINT "notification_log_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activity"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_log" ADD CONSTRAINT "notification_log_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "recipient"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
