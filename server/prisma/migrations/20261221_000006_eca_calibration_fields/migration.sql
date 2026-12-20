-- AlterTable
ALTER TABLE "Farm" ADD COLUMN     "ecaToEceCalibratedAt" TIMESTAMP(3),
ADD COLUMN     "ecaToEceIntercept" DOUBLE PRECISION,
ADD COLUMN     "ecaToEceR2" DOUBLE PRECISION,
ADD COLUMN     "ecaToEceSamples" INTEGER,
ADD COLUMN     "ecaToEceSlope" DOUBLE PRECISION;
