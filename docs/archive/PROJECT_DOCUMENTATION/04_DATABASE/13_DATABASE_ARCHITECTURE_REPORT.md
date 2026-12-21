# 13 – DATABASE ARCHITECTURE REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/prisma/schema.prisma`, `server/src/db/client.js`, `server/prisma/migrations/`

---

- **Database Engine:** PostgreSQL 16 (`salinity_shield` on `localhost:5432`).
- **ORM:** Prisma `5.22.0` (`@prisma/client` singleton in `server/src/db/client.js`).
- **Migration System:** Tracked SQL migrations in `server/prisma/migrations/20261128000001_open_source_ai_auth_iot/migration.sql` (**VERIFIED** via `npx prisma migrate status`).
- **Indexing:** Time-series index `@@index([farmId, timestamp])` and device index `@@index([farmId, deviceId, timestamp])` on `SalinityReading`; `@@index([farmId, userId, createdAt])` on `ChatMessage`; `@@index([farmId, status])` on `IotDevice`.
- **Cascading & Integrity:** `Farm` deletion cascades (`onDelete: Cascade`) to `SalinityReading`, `RiskAssessment`, `AgentRun`, `Advisory`, `Alert`, `ChatMessage`, and `IotDevice`. `ChatMessage.userId` uses `onDelete: SetNull`.
- **Status:** **VERIFIED**.
