-- AlterTable
ALTER TABLE "users" ADD COLUMN     "avatarPublicId" VARCHAR(255),
ADD COLUMN     "location" VARCHAR(100),
ADD COLUMN     "socialLinks" JSONB,
ADD COLUMN     "website" VARCHAR(255);
