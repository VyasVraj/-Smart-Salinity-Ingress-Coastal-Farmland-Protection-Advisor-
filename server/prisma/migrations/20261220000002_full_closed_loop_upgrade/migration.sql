-- AlterTable
ALTER TABLE "ActionExecution" ADD COLUMN     "defenseStage" TEXT;

-- AlterTable
ALTER TABLE "Actuator" ADD COLUMN     "blendRatioFresh" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "Farm" ADD COLUMN     "pondCapacityLiters" DOUBLE PRECISION NOT NULL DEFAULT 50000,
ADD COLUMN     "pondEC" DOUBLE PRECISION NOT NULL DEFAULT 0.8,
ADD COLUMN     "pondLevelPercent" DOUBLE PRECISION NOT NULL DEFAULT 65;

-- AlterTable
ALTER TABLE "FieldZone" ADD COLUMN     "cropMinMoisture" DOUBLE PRECISION NOT NULL DEFAULT 30;

-- AlterTable
ALTER TABLE "SalinityReading" ADD COLUMN     "chloride" DOUBLE PRECISION,
ADD COLUMN     "drainedVolumeLiters" DOUBLE PRECISION,
ADD COLUMN     "flowRateLpm" DOUBLE PRECISION,
ADD COLUMN     "linePressureBar" DOUBLE PRECISION,
ADD COLUMN     "nitrogen" DOUBLE PRECISION,
ADD COLUMN     "phosphorus" DOUBLE PRECISION,
ADD COLUMN     "potassium" DOUBLE PRECISION,
ADD COLUMN     "pumpCurrentAmps" DOUBLE PRECISION,
ADD COLUMN     "rsc" DOUBLE PRECISION,
ADD COLUMN     "sar" DOUBLE PRECISION,
ADD COLUMN     "sumpEC" DOUBLE PRECISION,
ADD COLUMN     "sumpWaterLevelM" DOUBLE PRECISION,
ADD COLUMN     "zoneId" TEXT;

-- CreateTable
CREATE TABLE "DrainageSaltLog" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "sumpEC" DOUBLE PRECISION NOT NULL,
    "drainedVolumeLiters" DOUBLE PRECISION NOT NULL,
    "saltRemovedKg" DOUBLE PRECISION NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DrainageSaltLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RegionalPlumeAlert" (
    "id" TEXT NOT NULL,
    "sourceFarmId" TEXT NOT NULL,
    "targetFarmId" TEXT NOT NULL,
    "distanceKm" DOUBLE PRECISION NOT NULL,
    "sourceECiw" DOUBLE PRECISION NOT NULL,
    "etaMinutes" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RegionalPlumeAlert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SoilHealthCardScan" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "rawOcrText" TEXT NOT NULL,
    "extractedJson" JSONB NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "appliedToFarm" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SoilHealthCardScan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SensorMaintenanceAlert" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "issueType" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "checklist" JSONB NOT NULL,
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SensorMaintenanceAlert_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DrainageSaltLog_farmId_recordedAt_idx" ON "DrainageSaltLog"("farmId", "recordedAt");

-- CreateIndex
CREATE INDEX "RegionalPlumeAlert_targetFarmId_status_createdAt_idx" ON "RegionalPlumeAlert"("targetFarmId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "SoilHealthCardScan_farmId_createdAt_idx" ON "SoilHealthCardScan"("farmId", "createdAt");

-- CreateIndex
CREATE INDEX "SensorMaintenanceAlert_farmId_resolved_createdAt_idx" ON "SensorMaintenanceAlert"("farmId", "resolved", "createdAt");

-- AddForeignKey
ALTER TABLE "DrainageSaltLog" ADD CONSTRAINT "DrainageSaltLog_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RegionalPlumeAlert" ADD CONSTRAINT "RegionalPlumeAlert_sourceFarmId_fkey" FOREIGN KEY ("sourceFarmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RegionalPlumeAlert" ADD CONSTRAINT "RegionalPlumeAlert_targetFarmId_fkey" FOREIGN KEY ("targetFarmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SoilHealthCardScan" ADD CONSTRAINT "SoilHealthCardScan_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SensorMaintenanceAlert" ADD CONSTRAINT "SensorMaintenanceAlert_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

