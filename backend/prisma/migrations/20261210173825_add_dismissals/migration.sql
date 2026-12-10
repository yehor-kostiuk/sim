-- AlterTable
ALTER TABLE "companies" ADD COLUMN     "warningsJson" TEXT;

-- CreateTable
CREATE TABLE "dismissals" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "weekNumber" INTEGER NOT NULL,
    "employeeName" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dismissals_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "dismissals_companyId_idx" ON "dismissals"("companyId");

-- AddForeignKey
ALTER TABLE "dismissals" ADD CONSTRAINT "dismissals_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
