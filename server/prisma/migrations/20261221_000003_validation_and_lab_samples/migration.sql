-- CreateTable
CREATE TABLE "StandardsValidation" (
    "id" TEXT NOT NULL,
    "standardKey" TEXT NOT NULL,
    "parameter" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "reviewerName" TEXT,
    "reviewerOrg" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StandardsValidation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LabSample" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "sampledAt" TIMESTAMP(3) NOT NULL,
    "method" TEXT NOT NULL,
    "soilEC" DOUBLE PRECISION,
    "groundwaterEC" DOUBLE PRECISION,
    "tds" DOUBLE PRECISION,
    "soilPH" DOUBLE PRECISION,
    "sar" DOUBLE PRECISION,
    "rsc" DOUBLE PRECISION,
    "labName" TEXT,
    "labelRiskLevel" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LabSample_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StandardsValidation_standardKey_key" ON "StandardsValidation"("standardKey");

-- CreateIndex
CREATE INDEX "LabSample_farmId_sampledAt_idx" ON "LabSample"("farmId", "sampledAt");

-- AddForeignKey
ALTER TABLE "LabSample" ADD CONSTRAINT "LabSample_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;
