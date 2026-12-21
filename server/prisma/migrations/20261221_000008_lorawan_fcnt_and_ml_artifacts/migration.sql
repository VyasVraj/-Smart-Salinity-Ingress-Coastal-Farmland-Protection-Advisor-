-- Phase 2: Persistent LoRaWAN frame counter replay protection & ML model artifact store
-- Additive migration only; no destructive changes.

ALTER TABLE "IotDevice"
  ADD COLUMN IF NOT EXISTS "lastFrameCounter" INTEGER;

CREATE TABLE IF NOT EXISTS "MlModelArtifact" (
  "id" TEXT NOT NULL,
  "modelId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "version" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'CANDIDATE_NOT_DEPLOYED',
  "labelSource" TEXT NOT NULL,
  "circular" BOOLEAN NOT NULL DEFAULT false,
  "metrics" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "artifact" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "trainedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MlModelArtifact_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "MlModelArtifact_modelId_key" ON "MlModelArtifact"("modelId");
CREATE INDEX IF NOT EXISTS "MlModelArtifact_status_trainedAt_idx" ON "MlModelArtifact"("status", "trainedAt");
