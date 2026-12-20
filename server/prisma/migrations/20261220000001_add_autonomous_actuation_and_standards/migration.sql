-- AlterTable
ALTER TABLE "Farm" ADD COLUMN     "autonomyMode" TEXT NOT NULL DEFAULT 'ADVISORY_ONLY',
ADD COLUMN     "season" TEXT NOT NULL DEFAULT 'RABI',
ADD COLUMN     "soilTexture" TEXT NOT NULL DEFAULT 'MODERATE';

-- CreateTable
CREATE TABLE "FieldZone" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "zoneType" TEXT NOT NULL,
    "areaHectares" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FieldZone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Actuator" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "zoneId" TEXT,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "manualOverride" BOOLEAN NOT NULL DEFAULT false,
    "deviceId" TEXT,
    "lastAckAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Actuator_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AutomationRule" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "metric" TEXT NOT NULL,
    "operator" TEXT NOT NULL,
    "threshold" DOUBLE PRECISION NOT NULL,
    "consecutiveRequired" INTEGER NOT NULL DEFAULT 2,
    "actionCommand" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AutomationRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ActionExecution" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "actuatorId" TEXT NOT NULL,
    "triggerReadingId" TEXT,
    "agentRunId" TEXT,
    "command" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "approvalStatus" TEXT NOT NULL,
    "commandPayload" JSONB NOT NULL,
    "sentAt" TIMESTAMP(3),
    "confirmedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ActionExecution_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FieldZone_farmId_idx" ON "FieldZone"("farmId");

-- CreateIndex
CREATE INDEX "Actuator_farmId_type_idx" ON "Actuator"("farmId", "type");

-- CreateIndex
CREATE INDEX "AutomationRule_farmId_enabled_idx" ON "AutomationRule"("farmId", "enabled");

-- CreateIndex
CREATE INDEX "ActionExecution_farmId_createdAt_idx" ON "ActionExecution"("farmId", "createdAt");

-- CreateIndex
CREATE INDEX "ActionExecution_farmId_approvalStatus_idx" ON "ActionExecution"("farmId", "approvalStatus");

-- AddForeignKey
ALTER TABLE "FieldZone" ADD CONSTRAINT "FieldZone_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Actuator" ADD CONSTRAINT "Actuator_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Actuator" ADD CONSTRAINT "Actuator_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "FieldZone"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AutomationRule" ADD CONSTRAINT "AutomationRule_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActionExecution" ADD CONSTRAINT "ActionExecution_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActionExecution" ADD CONSTRAINT "ActionExecution_actuatorId_fkey" FOREIGN KEY ("actuatorId") REFERENCES "Actuator"("id") ON DELETE CASCADE ON UPDATE CASCADE;

