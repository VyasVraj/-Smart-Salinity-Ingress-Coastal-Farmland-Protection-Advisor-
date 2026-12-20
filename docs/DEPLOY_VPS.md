# VPS Production Deployment Guide (`docker-compose.prod.yml` + `Caddyfile`)

Status: **NOT DEPLOYED** (Stack has not been deployed from this repository; follow and record a real run before marking verified).

## 1. Required Environment Variables (`.env`)
- `NODE_ENV=production`
- `REQUIRE_AUTH=true`
- `POSTGRES_PASSWORD=<strong-db-password>`
- `JWT_SECRET=<64-char-random-hex>`
- `MQTT_COMMAND_SECRET=<64-char-random-hex>`
- `CLIENT_URL=https://your-domain.example`
- `ALLOWED_ORIGINS=https://your-domain.example`
- `SITE_DOMAIN=your-domain.example`

## 2. Firewall Ports
- Allow `80/tcp` and `443/tcp` (Caddy automatic HTTPS).
- Keep `5432` (PostgreSQL) and `5000` (Fastify) internal to the Docker network.
- Allow `1883/tcp` (or TLS `8883/tcp`) only if `--profile mosquitto` is enabled for field IoT devices.

## 3. First-Run Commands
```bash
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec server npx prisma migrate deploy
docker compose -f docker-compose.prod.yml exec server node prisma/seed.js
```

## 4. Backup Cron & Post-Deploy Checklist
- Schedule `server/scripts/backup-db.mjs` daily with `BACKUP_ENCRYPTION_KEY` and `BACKUP_UPLOAD_COMMAND`.
- Verify `/api/health` returns `{ status: "ok" }` (no internals exposed).
- Verify `/api/ai/health` returns `401` when unauthenticated.
- Verify HTTPS certificate issuance via Caddy.
