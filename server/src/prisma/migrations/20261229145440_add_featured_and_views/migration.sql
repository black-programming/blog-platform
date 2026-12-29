-- AlterTable
ALTER TABLE "posts" ADD COLUMN     "isFeatured" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "viewsCount" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "posts_isFeatured_publishedAt_idx" ON "posts"("isFeatured", "publishedAt" DESC);

-- CreateIndex
CREATE INDEX "posts_viewsCount_idx" ON "posts"("viewsCount" DESC);
