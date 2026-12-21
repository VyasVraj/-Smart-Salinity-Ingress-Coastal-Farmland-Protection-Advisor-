# 52 – SYSTEM ARCHITECTURE DIAGRAMS

**Audit Date:** 2026-11-28  

---

## 1. End-to-End Request & Event Pipeline
```mermaid
sequenceDiagram
  participant Client as React SPA (:5173)
  participant API as Fastify (:5000)
  participant Pipe as readingPipeline.js
  participant Risk as riskEngine.js
  participant DB as PostgreSQL
  participant Orch as orchestrator.js
  participant AI as Ollama (qwen2.5:3b)

  Client->>API: POST /api/readings
  API->>Pipe: processReading()
  Pipe->>DB: Create SalinityReading + fetch latest 10
  Pipe->>Risk: calculateRisk(reading, history)
  Pipe->>DB: Create RiskAssessment
  API-->>Client: 201 Created
  Pipe--)Orch: setImmediate(orchestrate)
  Orch->>AI: 6 Agents (structured JSON + Zod)
  Orch->>DB: Save AgentRun, Advisory, Alert
  Orch--)Client: Socket.IO single emit (agent:completed, alert:created)
```

## 2. Authentication & RBAC Flow
```mermaid
flowchart TD
  Req["HTTP / Socket.IO Request"] --> Extract["Extract Bearer JWT or ss_token Cookie"]
  Extract --> Verify{"verifyToken() valid?"}
  Verify -->|Yes| Attach["Attach req.user (sub, email, role)"]
  Verify -->|No & REQUIRE_AUTH=true| R401["401 Unauthorized"]
  Verify -->|No & REQUIRE_AUTH=false| Anon["req.user = null (dev mode)"]
  Attach --> FarmCheck{"canAccessFarm(farm, req.user)"}
  FarmCheck -->|ADMIN / AGRONOMIST / Owner| Allow["200 OK"]
  FarmCheck -->|Other FARMER| R403["403 Forbidden"]
```
