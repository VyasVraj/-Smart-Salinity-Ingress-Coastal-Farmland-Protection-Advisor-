# 44 – BACKUP, RECOVERY AND MONITORING REPORT

**Audit Date:** 2026-11-28  

---

- **Backup Procedure:** `pg_dump -U postgres -Fc salinity_shield > backup_$(date +%F).dump` (**IMPLEMENTED** in docs, **NOT VERIFIED** as automated cron).
- **Restore Procedure:** `pg_restore -U postgres -d salinity_shield --clean --if-exists backup_YYYY-MM-DD.dump`.
- **Health & Monitoring Endpoints:** `GET /api/health` (server + AI status), `GET /api/ai/health` (Ollama + installed models + latency), `GET /api/iot/status` (MQTT connection status).
- **Logging:** Fastify structured Pino logger (`info` in dev, `warn` in prod) + `AgentRun` audit table in PostgreSQL.
