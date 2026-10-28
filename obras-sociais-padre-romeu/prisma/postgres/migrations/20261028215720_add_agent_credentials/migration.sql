-- CreateEnum
CREATE TYPE "PasswordTokenPurpose" AS ENUM ('INVITE', 'RESET');

-- AlterTable
ALTER TABLE "agent" ADD COLUMN     "password_changed_at" TIMESTAMP(3),
ADD COLUMN     "password_hash" VARCHAR(255);

-- CreateTable
CREATE TABLE "password_token" (
    "id" SERIAL NOT NULL,
    "agent_id" INTEGER NOT NULL,
    "token_hash" VARCHAR(64) NOT NULL,
    "purpose" "PasswordTokenPurpose" NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "used_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_token_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "password_token_token_hash_key" ON "password_token"("token_hash");

-- CreateIndex
CREATE INDEX "password_token_agent_id_idx" ON "password_token"("agent_id");

-- AddForeignKey
ALTER TABLE "password_token" ADD CONSTRAINT "password_token_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "agent"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
