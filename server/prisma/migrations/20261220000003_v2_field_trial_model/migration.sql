-- CreateTable
CREATE TABLE "FieldTrial" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "crop" TEXT NOT NULL,
    "initialSoilEC" DOUBLE PRECISION,
    "targetSoilEC" DOUBLE PRECISION,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "observations" JSONB NOT NULL DEFAULT '[]',
    "expertReviewed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FieldTrial_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FieldTrial_farmId_status_idx" ON "FieldTrial"("farmId", "status");

-- AddForeignKey
ALTER TABLE "FieldTrial" ADD CONSTRAINT "FieldTrial_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

