-- CreateEnum
CREATE TYPE "AddonType" AS ENUM ('SINGLE_CHOICE', 'MULTIPLE_CHOICE');

-- CreateEnum
CREATE TYPE "PriceType" AS ENUM ('FIXED', 'PERCENTAGE');

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "addons" JSONB;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "groupId" TEXT,
ADD COLUMN     "isMainVariant" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Promo" ADD COLUMN     "badge" TEXT,
ADD COLUMN     "imagePositionX" INTEGER NOT NULL DEFAULT 80,
ADD COLUMN     "imagePositionY" INTEGER NOT NULL DEFAULT 50;

-- CreateTable
CREATE TABLE "AddonGroup" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "type" "AddonType" NOT NULL DEFAULT 'SINGLE_CHOICE',
    "isRequired" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AddonGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AddonOption" (
    "id" SERIAL NOT NULL,
    "groupId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "priceType" "PriceType" NOT NULL DEFAULT 'FIXED',
    "priceValue" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "isRecommended" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AddonOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_AddonGroupToCategory" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "_AddonGroupToProduct" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_AddonGroupToCategory_AB_unique" ON "_AddonGroupToCategory"("A", "B");

-- CreateIndex
CREATE INDEX "_AddonGroupToCategory_B_index" ON "_AddonGroupToCategory"("B");

-- CreateIndex
CREATE UNIQUE INDEX "_AddonGroupToProduct_AB_unique" ON "_AddonGroupToProduct"("A", "B");

-- CreateIndex
CREATE INDEX "_AddonGroupToProduct_B_index" ON "_AddonGroupToProduct"("B");

-- AddForeignKey
ALTER TABLE "AddonOption" ADD CONSTRAINT "AddonOption_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "AddonGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AddonGroupToCategory" ADD CONSTRAINT "_AddonGroupToCategory_A_fkey" FOREIGN KEY ("A") REFERENCES "AddonGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AddonGroupToCategory" ADD CONSTRAINT "_AddonGroupToCategory_B_fkey" FOREIGN KEY ("B") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AddonGroupToProduct" ADD CONSTRAINT "_AddonGroupToProduct_A_fkey" FOREIGN KEY ("A") REFERENCES "AddonGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AddonGroupToProduct" ADD CONSTRAINT "_AddonGroupToProduct_B_fkey" FOREIGN KEY ("B") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
