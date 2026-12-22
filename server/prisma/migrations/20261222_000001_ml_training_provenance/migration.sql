-- AlterTable
ALTER TABLE "MlModelArtifact" ADD COLUMN IF NOT EXISTS "trainingDataHash" TEXT;
ALTER TABLE "MlModelArtifact" ADD COLUMN IF NOT EXISTS "realSampleCount" INTEGER DEFAULT 0;
