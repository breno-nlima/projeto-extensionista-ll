-- AlterTable
ALTER TABLE "recipient" ADD COLUMN     "image_authorization_expires_at" TIMESTAMP(3),
ADD COLUMN     "image_authorized_at" TIMESTAMP(3),
ADD COLUMN     "image_authorized_by" VARCHAR(150);
