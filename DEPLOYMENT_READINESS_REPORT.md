# DEPLOYMENT READINESS REPORT

**Date:** 2026-11-28  

---

## 1. Containerization & Infrastructure
- **Dockerfiles:** Created `server/Dockerfile` (Node 20 Alpine, runs `npx prisma migrate deploy && node src/server.js`) and `client/Dockerfile` (Vite build -> Nginx 1.27 Alpine with `/api` & `/socket.io` reverse proxy + security headers).
- **Docker Compose (`docker-compose.yml`):** Orchestrates `postgres:16-alpine`, `ollama/ollama:latest`, `eclipse-mosquitto:2`, `server`, and `client` with persistent named volumes (`postgres_data`, `ollama_data`, `mosquitto_data`).
- **Docker Runtime Verification:** `docker` CLI is not installed in the current Windows audit environment, so `docker compose up --build` was **NOT EXECUTED** here and remains to be verified on a Docker-enabled host.

## 2. Database Backup & Restore
- **Backup:** `pg_dump -U postgres -Fc salinity_shield > backup_$(date +%F).dump`
- **Restore:** `pg_restore -U postgres -d salinity_shield --clean --if-exists backup_YYYY-MM-DD.dump`
- **Migrations:** Tracked via `server/prisma/migrations/20261128000001_open_source_ai_auth_iot/migration.sql` (zero destructive resets).

## 3. Hosting & AI Hardware Requirements
- **Minimum Pilot Server:** 4 vCPU, 16 GB RAM, 50 GB SSD (CPU inference possible with `qwen2.5:3b` at higher latency; 6–8 GB VRAM GPU recommended for <3s response times).
- **HTTPS / Reverse Proxy:** Terminate TLS at Nginx/Caddy/Traefik in front of port 80/443 in production; set `NODE_ENV=production`, strong `JWT_SECRET`, `REQUIRE_AUTH=true`, and Mosquitto `password.txt`.

## 4. Deployment Blockers
- Docker Compose build/startup not executed locally (Docker Desktop not installed on this machine).
- `npm audit` vulnerabilities (`server`: 12, `client`: 6) should be reviewed/patched before public production exposure.
