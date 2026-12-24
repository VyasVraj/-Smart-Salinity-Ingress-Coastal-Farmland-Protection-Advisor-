# VPS Production Deployment Guide (`docker-compose.prod.yml` + `Caddyfile`)

> **Status: `NOT DEPLOYED`** — This stack has **not** been deployed from this repository. Static review of `docker-compose.prod.yml` and `Caddyfile` passed; `docker compose config` was **not** run locally because `docker` is not installed on this machine.

## 1. Prerequisites
- Linux VPS (Ubuntu 22.04/24.04 recommended) with Docker Engine and Docker Compose v2.
- Domain DNS `A` record pointing to the VPS IP.
- Open firewall ports: `80/tcp` and `443/tcp` (keep `5432` and `5000` internal to the Docker network; expose `1883/tcp` or TLS `8883/tcp` **only** if using `--profile mosquitto`).

## 2. Configure Environment
```bash
cp .env.production.example .env
# Edit .env and set strong values for:
# POSTGRES_PASSWORD, JWT_SECRET, MQTT_COMMAND_SECRET, LORAWAN_WEBHOOK_SECRET,
# SITE_DOMAIN, CLIENT_URL, ALLOWED_ORIGINS
```

## 3. Start Stack & Run Migrations
```bash
docker compose -f docker-compose.prod.yml config
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec server npx prisma migrate deploy
```
*(Database migration note: `prisma migrate deploy` works directly on an empty PostgreSQL DB via the baseline migration `20261127000000_init_base_schema`. On an existing DB created prior to baseline tracking, run `npx prisma migrate resolve --applied 20261127000000_init_base_schema` once before `npx prisma migrate deploy`. Optional profiles: add `--profile ollama` for local LLM inference or `--profile mosquitto` for MQTT broker.)*

## 4. Bootstrap Admin Account (Do NOT seed demo accounts in prod)
```bash
docker compose -f docker-compose.prod.yml exec \
  -e ADMIN_EMAIL=admin@your-domain.example \
  -e ADMIN_PASSWORD='<strong-12+-char-password>' \
  -e ADMIN_NAME='Admin User' \
  server node scripts/create-admin.mjs
```

## 5. Run Post-Deploy Smoke Test
```bash
node scripts/smoke-test.mjs https://your-domain.example
```
Expected: `6/6 passed` (`/api/health` returns `{ status: "ok", time }` with no internals; `/api/ai/health`, `/api/farms`, and `/api/metrics` return `401`).

## 6. Daily Encrypted Backups
Schedule `server/scripts/backup-db.mjs` via cron (`scripts/backup-cron.example`) with `BACKUP_ENCRYPTION_KEY` and `BACKUP_UPLOAD_COMMAND`.

## 7. Optional Production Integrations
- **Sentinel-2 Satellite WMS (`VITE_SENTINEL_WMS_URL`):** Set your Copernicus Data Space Ecosystem / Sentinel Hub WMS URL in `client/.env` before building the client (`https://sh.dataspace.copernicus.eu/ogc/wms/<INSTANCE_ID>`) with `NDSI` and `NDVI` layer names. When unset, `HeatmapPage` uses the offline simulated overlay.
- **Multi-Instance Redis Rate Limiter (`REDIS_URL`):** Required in `NODE_ENV=production` for shared rate-limiting across worker processes.
