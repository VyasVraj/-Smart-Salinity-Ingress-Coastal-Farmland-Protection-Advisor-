# 34 – COMPLETE TECHNOLOGY STACK REPORT

**Audit Date:** 2026-11-28  

---

| Layer | Technology | Version | Purpose | Status |
|---|---|---|---|---|
| Frontend | React / React DOM | `18.3.1` | SPA UI framework | **VERIFIED** |
| Build | Vite | `5.4.21` | Dev server & production bundler | **VERIFIED** |
| Styling | Tailwind CSS | `3.4.11` | Utility CSS + custom design tokens | **VERIFIED** |
| State/Routing | TanStack Query / React Router | `5.56.2` / `6.26.2` | Server state caching & SPA routing | **VERIFIED** |
| Visualization | Recharts / Leaflet | `2.12.7` / `1.9.4` | Trend charts & geospatial risk maps | **VERIFIED** |
| Backend | Node.js / Fastify | `24.18.0` / `4.28.1` | HTTP REST API server | **VERIFIED** |
| Real-Time | Socket.IO | `4.7.5` | Bi-directional WebSocket events | **VERIFIED** |
| Database/ORM | PostgreSQL / Prisma | `16` / `5.22.0` | Relational + time-series persistence | **VERIFIED** |
| Validation | Zod | `3.23.8` | Request & AI JSON schema validation | **VERIFIED** |
| AI Runtime | Ollama (`qwen2.5:3b`) | `0.40.19` | Open-weight local/self-hosted LLM | **VERIFIED** |
| IoT Broker | Eclipse Mosquitto (Docker) | `2.x` | MQTT telemetry broker | **IMPLEMENTED** (`NOT VERIFIED` live) |
