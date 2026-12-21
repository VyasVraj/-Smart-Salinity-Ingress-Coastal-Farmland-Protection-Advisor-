# 36 – ENVIRONMENT VARIABLES AND CONFIGURATION GUIDE

**Audit Date:** 2026-11-28  
**Sources:** `server/.env.example`, `client/.env.example`, `server/src/config/env.js`

---

## Server (`server/.env`)
| Variable | Required | Example / Default | Purpose |
|---|---|---|---|
| `AI_PROVIDER` | Yes | `ollama` (`ollama` \| `mock`) | Selects AI provider |
| `OLLAMA_BASE_URL` | If `ollama` | `http://localhost:11434` | Ollama HTTP endpoint |
| `OLLAMA_MODEL` | If `ollama` | `qwen2.5:3b` | Open-weight model ID |
| `AI_REQUEST_TIMEOUT_MS` | No | `60000` | Per-request AI timeout |
| `AI_MAX_RETRIES` | No | `2` | Bounded retry count |
| `AI_MAX_CONCURRENT` | No | `2` | Orchestrator concurrency limit |
| `AI_ENABLE_FALLBACK` | No | `true` | Enable deterministic fallback |
| `DATABASE_URL` | Yes | `postgresql://postgres:<pw>@localhost:5432/salinity_shield` | PostgreSQL connection |
| `PORT` / `CLIENT_URL` / `NODE_ENV` | No | `5000` / `http://localhost:5173` / `development` | Server & CORS settings |
| `JWT_SECRET` | Prod Yes | `<random-32+-char-secret>` | HMAC-SHA256 JWT signing key |
| `REQUIRE_AUTH` | No | `false` (`true` in prod) | Enforces JWT on APIs & Socket.IO |
| `MQTT_ENABLED` / `MQTT_BROKER_URL` | No | `false` / `mqtt://localhost:1883` | Optional Mosquitto broker |

## Client (`client/.env`)
- `VITE_API_URL` (optional; Vite proxy handles `/api` in dev), `VITE_GOOGLE_MAPS_API_KEY` (optional; Leaflet works without it).
