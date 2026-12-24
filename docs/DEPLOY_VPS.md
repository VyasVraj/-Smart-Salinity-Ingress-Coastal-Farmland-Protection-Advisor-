# VPS Production Deployment Guide (`docker-compose.prod.yml` + `Caddyfile`)

> **Status: `NOT DEPLOYED`** — The production Docker Compose stack has **not** been deployed to a remote VPS from this workstation. It **was** validated end-to-end in GitHub Actions CI (`docker-prod` job, Run `51526035684`: `config`, `build`, `up -d`, `/api/health`, `SMOKE_FULL=true` `21/21`, `restart server` idempotent `migrate deploy`, `down -v`).

## 1. Prerequisites & Network Ports
- **Server:** Ubuntu 22.04/24.04 VPS with Docker Engine & Docker Compose v2.
- **DNS Records:** `A` (and optional `AAAA`) record for `${SITE_DOMAIN}` pointing to the VPS public IP.
- **Firewall Ports:**
  - `80/tcp` and `443/tcp` open for Caddy automatic HTTPS reverse proxy.
  - `5432/tcp` (PostgreSQL) and `5000/tcp` (Fastify API) remain **internal** to the Docker network.
  - `8883/tcp` open **only** if exposing Mosquitto with `MQTT_TLS_ENABLED=true`.

## 2. Required Environment Variables (`scripts/preflight.mjs`)
Generate strong random secrets using `node scripts/gen-secrets.mjs` into an untracked `.env` file (never commit `.env`):
- **Core & Auth:** `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `JWT_SECRET` (≥32 chars), `MQTT_COMMAND_SECRET` (≥32 chars), `SITE_DOMAIN`, `CLIENT_URL`, `ALLOWED_ORIGINS`, `NODE_ENV=production`, `REQUIRE_AUTH=true`.
- **Production Hardening (`preflight.mjs`):** `LORAWAN_WEBHOOK_SECRET`, `METRICS_TOKEN`, `BACKUP_ENCRYPTION_KEY`, `REDIS_URL` (required in production for shared rate limiting).
- **Optional Integrations:** `AI_PROVIDER` (`ollama` / `mock`), `MQTT_ENABLED`, `MQTT_TLS_ENABLED`, `MQTT_CA_CERT_PATH`, `MQTT_CLIENT_CERT_PATH`, `MQTT_CLIENT_KEY_PATH`, `NOTIFICATION_PROVIDER` (`mock` / `twilio`), `TWILIO_*`, `TIDE_API_URL`, `SENTRY_DSN`.
- **Do NOT set `ALLOW_DEMO_SEED=true` or `DEMO_PASSWORD` in production.**

## 3. Exact CI-Verified Compose Commands & First-Run Bootstrap
```bash
# 1. Validate rendered Compose configuration
docker compose -f docker-compose.prod.yml config > /dev/null

# 2. Build and start services (Caddy + client + server + postgres)
docker compose -f docker-compose.prod.yml build
docker compose -f docker-compose.prod.yml up -d

# 3. Wait for health check
curl -sf https://${SITE_DOMAIN}/api/health

# 4. Bootstrap initial ADMIN user (do NOT seed demo accounts in prod)
docker compose -f docker-compose.prod.yml exec \
  -e ADMIN_EMAIL=admin@your-domain.example \
  -e ADMIN_PASSWORD='<strong-12+-char-password>' \
  -e ADMIN_NAME='Admin User' \
  server node scripts/create-admin.mjs

# 5. Run remote non-destructive smoke test (6/6)
SMOKE_FULL=false node scripts/smoke-test.mjs https://${SITE_DOMAIN}
```
- **Fresh VPS Database Note:** A fresh VPS needs **no** `npx prisma db push` and **no** `prisma migrate resolve`. `server/Dockerfile` runs `npx prisma migrate deploy` on container startup, which applies all `16` migrations cleanly from the baseline `20261127000000_init_base_schema` (and is idempotent on container restart). `npx prisma migrate resolve --applied 20261127000000_init_base_schema` is **only** for legacy databases created before baseline migration tracking existed.

## 4. Go-Live Checklist (Backups, Off-Site Copy & Rollback)
1. **Verify Backups (`scripts/backup-cron.example`):** Schedule daily encrypted backups (`server/scripts/backup-db.mjs` with `BACKUP_ENCRYPTION_KEY`) and configure `BACKUP_UPLOAD_COMMAND` for off-site object storage copy.
2. **Test Restore:** Periodically verify `node server/scripts/restore-db.mjs <backup.enc>` into a throwaway database.
3. **Rollback Plan:** Pin the previous green Git tag (`git checkout <prev-tag>`), run `docker compose -f docker-compose.prod.yml up -d --build`, and restore the latest verified database backup if a schema change occurred.
