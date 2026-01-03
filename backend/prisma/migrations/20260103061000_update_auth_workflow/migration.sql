/*
  Warnings:

  - A unique constraint covering the columns `[joinYear,serialNumber]` on the table `Employee` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `joinYear` to the `Employee` table without a default value. This is not possible if the table is not empty.
  - Added the required column `serialNumber` to the `Employee` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "joinYear" INTEGER NOT NULL,
ADD COLUMN     "serialNumber" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "createdBy" TEXT,
ADD COLUMN     "mustChangePassword" BOOLEAN NOT NULL DEFAULT true;

-- CreateIndex
CREATE UNIQUE INDEX "Employee_joinYear_serialNumber_key" ON "Employee"("joinYear", "serialNumber");
