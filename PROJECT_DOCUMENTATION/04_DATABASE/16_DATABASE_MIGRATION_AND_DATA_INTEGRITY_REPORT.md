# 16 – DATABASE MIGRATION AND DATA INTEGRITY REPORT

**Audit Date:** 2026-11-28  

---

- **Tracked Migration:** `server/prisma/migrations/20261128000001_open_source_ai_auth_iot/migration.sql` applied non-destructively via `prisma db execute` + `prisma migrate resolve --applied` (**VERIFIED**).
- **Data Preservation:** Existing seeded farms (`Bhavnagar A`, `Jamnagar B`, `Kutch C`) and readings were preserved without resets (`prisma migrate reset` was never run).
- **Duplicate Protection:**
  - `Farm`: Case-insensitive `(farmName, district)` duplicate check (`409 Conflict`).
  - `SalinityReading`: `(farmId, deviceId, timestamp)` duplicate check for offline-buffered IoT retries.
  - `Alert`: 15-minute deduplication window per `(farmId, severity, ACTIVE)`.
- **Known Limitations:** `Farm` deletion uses hard cascade (`onDelete: Cascade`) rather than soft-delete (`deletedAt`); automated scheduled `pg_dump` backups are documented but not yet configured as a cron/daemon job.
