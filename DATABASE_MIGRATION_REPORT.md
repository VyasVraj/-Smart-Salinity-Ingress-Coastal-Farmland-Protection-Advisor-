# DATABASE MIGRATION REPORT

**Date:** 2026-11-28  
**Database:** PostgreSQL 16 (`salinity_shield` on `localhost:5432`)  
**Status:** **PASS**

---

## Migration Summary
- **Migration Created:** `server/prisma/migrations/20261128000001_open_source_ai_auth_iot/migration.sql`
- **Changes Applied (100% Non-Destructive):**
  - `ALTER TABLE "SalinityReading" ADD COLUMN "deviceId" TEXT;`
  - `ALTER TABLE "User" ADD COLUMN "passwordHash" TEXT, ADD COLUMN "role" TEXT NOT NULL DEFAULT 'FARMER';`
  - `CREATE TABLE "ChatMessage"` + index `(farmId, userId, createdAt)`
  - `CREATE TABLE "IotDevice"` + unique index `(deviceId)` + index `(farmId, status)`
- **Verification:** `npx prisma migrate status` -> `1 migration found in prisma/migrations. Database schema is up to date!` All existing farms, readings, alerts, and advisories preserved.
- **Rollback Procedure:** Restore from `pg_dump -Fc` backup (`pg_restore --clean --if-exists`), or drop `ChatMessage` & `IotDevice` tables and drop the 3 added columns (`deviceId`, `passwordHash`, `role`) if rolling back to baseline schema.
