# SYSTEM ARCHITECTURE — SALINITY SHIELD AI

```mermaid
flowchart LR
  UI["React 18 + Vite SPA"] -->|HTTP /api| API["Fastify Backend (:5000)"]
  UI <-->|WebSocket| SIO["Socket.IO"]
  IOT["ESP32 / LoRaWAN / ChirpStack"] -->|MQTT / HTTP| ING["IoT Ingestion Service"]
  ING --> PIPE["Reading Pipeline"]
  API --> PIPE
  PIPE --> RISK["Deterministic Risk Engine"]
  PIPE --> DB[("PostgreSQL 16 + Prisma")]
  PIPE --> ORCH["6-Agent Orchestrator"]
  ORCH --> AISP["AIProvider Abstraction"]
  AISP --> OLL["Ollama (qwen2.5:3b)"]
  AISP --> FB["Localized Deterministic Fallbacks"]
  ORCH --> SIO
```

- **Frontend:** React 18, Vite, Tailwind CSS, TanStack Query, Recharts, Leaflet, Socket.IO Client.
- **Backend:** Node.js, Fastify (1 MiB body limit, rate limiting, security headers), Socket.IO (JWT + room ownership), Prisma ORM, Zod.
- **Database:** PostgreSQL 16 with tracked Prisma migrations.
- **AI Runtime:** Provider-independent `AIProvider` (`OllamaProvider` default, `MockAIProvider` for tests).
- **IoT Layer:** Device-key authenticated HTTP `/api/iot/telemetry` and optional Mosquitto MQTT adapter.
