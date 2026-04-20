-- CreateEnum
CREATE TYPE "Plan" AS ENUM ('FREE', 'PRO', 'BUSINESS');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "brandColor" TEXT,
ADD COLUMN     "coverUrl" TEXT,
ADD COLUMN     "galleryUrls" TEXT[],
ADD COLUMN     "logoUrl" TEXT,
ADD COLUMN     "plan" "Plan" NOT NULL DEFAULT 'FREE';
