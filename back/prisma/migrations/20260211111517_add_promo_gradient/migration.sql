/*
  Warnings:

  - A unique constraint covering the columns `[amocrmId]` on the table `Order` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "amocrmId" INTEGER;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "description" TEXT,
ADD COLUMN     "images" TEXT[];

-- AlterTable
ALTER TABLE "Promo" ADD COLUMN     "gradient" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Order_amocrmId_key" ON "Order"("amocrmId");
