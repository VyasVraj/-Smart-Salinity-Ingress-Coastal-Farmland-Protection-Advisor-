# 43 – PRODUCTION DEPLOYMENT GUIDE

**Audit Date:** 2026-11-28  

---

## Required Pre-Production Steps
1. Set `NODE_ENV=production`, `REQUIRE_AUTH=true`, and a strong `JWT_SECRET` (32+ random chars).
2. Create `mosquitto/config/password.txt` via `mosquitto_passwd` before starting Mosquitto.
3. Terminate HTTPS/TLS in front of Nginx port 80 (e.g., Caddy, Traefik, or host Nginx + Let's Encrypt).
4. Start stack: `docker compose up -d --build` and pull model: `docker compose exec ollama ollama pull qwen2.5:3b` (or `qwen2.5:7b` on 8 GB+ VRAM).
5. Verify `/api/health`, `/api/ai/health`, and `npx prisma migrate status`.
