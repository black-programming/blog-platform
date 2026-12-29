-- CreateEnum
CREATE TYPE "CommentStatus" AS ENUM ('VISIBLE', 'HIDDEN', 'DELETED');

-- AlterTable
ALTER TABLE "comments" ADD COLUMN     "isEdited" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "status" "CommentStatus" NOT NULL DEFAULT 'VISIBLE';

-- CreateIndex
CREATE INDEX "comments_postId_parentId_status_createdAt_idx" ON "comments"("postId", "parentId", "status", "createdAt");
