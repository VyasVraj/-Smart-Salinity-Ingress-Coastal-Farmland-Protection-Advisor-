ALTER TABLE "Farm" ADD COLUMN IF NOT EXISTS "fullAutoEnabled" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Farm" ADD COLUMN IF NOT EXISTS "fullAutoEnabledAt" TIMESTAMP(3);
ALTER TABLE "Farm" ADD COLUMN IF NOT EXISTS "fullAutoEnabledBy" TEXT;

CREATE TABLE IF NOT EXISTS "AuditLog" (
  "id" TEXT NOT NULL,
  "userId" TEXT,
  "farmId" TEXT,
  "action" TEXT NOT NULL,
  "detail" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "AuditLog_farmId_createdAt_idx" ON "AuditLog"("farmId", "createdAt");
CREATE INDEX IF NOT EXISTS "AuditLog_action_createdAt_idx" ON "AuditLog"("action", "createdAt");
