/*
  Warnings:

  - A unique constraint covering the columns `[zoomosId]` on the table `Product` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "zoomosId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Product_zoomosId_key" ON "Product"("zoomosId");
