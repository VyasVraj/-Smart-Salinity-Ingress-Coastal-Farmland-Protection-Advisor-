# 41 – DEPLOYMENT ARCHITECTURE REPORT

**Audit Date:** 2026-11-28  
**Sources:** `docker-compose.yml`, `server/Dockerfile`, `client/Dockerfile`, `client/nginx.conf`, `mosquitto/config/mosquitto.conf`

---

- **Development Environment:** Node.js `v24.18.0`, local PostgreSQL 16 (`:5432`), local Ollama (`:11434`), Fastify (`:5000`), Vite (`:5173`) — **VERIFIED** (currently running).
- **Production Container Architecture (`docker-compose.yml`):** 5 services (`postgres:16-alpine`, `ollama/ollama:latest`, `eclipse-mosquitto:2`, `server`, `client` Nginx `1.27-alpine`) with persistent volumes (`postgres_data`, `ollama_data`, `mosquitto_data`).
- **Reverse Proxy (`client/nginx.conf`):** Serves static Vite `dist/`, proxies `/api/` and `/socket.io/` (WebSocket upgrade) to `server:5000`, adds security headers.
- **Verification Status:** Container files are **IMPLEMENTED**, **NOT VERIFIED** (`docker` CLI not installed on this Windows host).
