-- AlterTable
ALTER TABLE "Farm" ADD COLUMN     "archivedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "IotDevice" ADD COLUMN     "deviceType" TEXT NOT NULL DEFAULT 'ESP32_LORAWAN',
ADD COLUMN     "failureCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "firmwareVersion" TEXT,
ADD COLUMN     "lastHeartbeatAt" TIMESTAMP(3),
ADD COLUMN     "protocol" TEXT NOT NULL DEFAULT 'HTTP',
ADD COLUMN     "supportedSensors" TEXT,
ALTER COLUMN "status" SET DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "SalinityReading" ADD COLUMN     "calibrationRef" TEXT,
ADD COLUMN     "ingestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "isTdsDerived" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "messageId" TEXT,
ADD COLUMN     "qualityStatus" TEXT NOT NULL DEFAULT 'VALID',
ADD COLUMN     "rawPayload" TEXT,
ADD COLUMN     "sequenceNumber" INTEGER,
ADD COLUMN     "validationFlags" TEXT;

-- CreateTable
CREATE TABLE "DeviceCalibration" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "sensorField" TEXT NOT NULL,
    "calibratedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "method" TEXT NOT NULL,
    "referenceStandard" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "nextReviewAt" TIMESTAMP(3),
    "operatorName" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DeviceCalibration_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DeviceCalibration_deviceId_calibratedAt_idx" ON "DeviceCalibration"("deviceId", "calibratedAt");

-- AddForeignKey
ALTER TABLE "DeviceCalibration" ADD CONSTRAINT "DeviceCalibration_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "IotDevice"("deviceId") ON DELETE CASCADE ON UPDATE CASCADE;
