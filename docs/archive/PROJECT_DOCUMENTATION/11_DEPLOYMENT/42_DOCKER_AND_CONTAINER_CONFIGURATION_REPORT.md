# 42 – DOCKER AND CONTAINER CONFIGURATION REPORT

**Audit Date:** 2026-11-28  

---

| Service | Image / Build | Port(s) | Persistent Volume | Healthcheck / Startup | Status |
|---|---|---|---|---|---|
| `postgres` | `postgres:16-alpine` | internal `5432` | `postgres_data` | `pg_isready` every 10s | **IMPLEMENTED** (`NOT VERIFIED`) |
| `ollama` | `ollama/ollama:latest` | `11434:11434` | `ollama_data` | Manual `ollama pull qwen2.5:3b` required | **IMPLEMENTED** (`NOT VERIFIED`) |
| `mosquitto` | `eclipse-mosquitto:2` | `1883:1883` | `mosquitto_data` | `allow_anonymous false` (needs `password.txt`) | **IMPLEMENTED** (`NOT VERIFIED`) |
| `server` | `./server/Dockerfile` | `5000:5000` | — | `npx prisma migrate deploy && node src/server.js` | **IMPLEMENTED** (`NOT VERIFIED`) |
| `client` | `./client/Dockerfile` | `8080:80` | — | Nginx `1.27-alpine` | **IMPLEMENTED** (`NOT VERIFIED`) |
