-- CreateEnum
CREATE TYPE "UtilityType" AS ENUM ('ELECTRIC', 'GAS', 'WATER_SEWER', 'GARBAGE');

-- CreateTable
CREATE TABLE "utilities" (
    "id" TEXT NOT NULL,
    "type" "UtilityType" NOT NULL,
    "provider" TEXT,
    "accountNumber" TEXT,
    "billingPeriodStart" TIMESTAMP(3) NOT NULL,
    "billingPeriodEnd" TIMESTAMP(3) NOT NULL,
    "usage" DOUBLE PRECISION,
    "usageUnit" TEXT,
    "cost" DOUBLE PRECISION NOT NULL,
    "notes" TEXT,
    "rawData" TEXT,
    "aiAnalysis" TEXT,
    "fileName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "utilities_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "utilities_type_idx" ON "utilities"("type");

-- CreateIndex
CREATE INDEX "utilities_billingPeriodStart_idx" ON "utilities"("billingPeriodStart");
