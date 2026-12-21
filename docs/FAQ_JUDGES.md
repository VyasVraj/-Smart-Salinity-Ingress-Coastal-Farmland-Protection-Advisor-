# Judges & Evaluator FAQ — Salinity Shield AI

### 1. Does your AI calculate the salinity risk score?
**No.** By design (*Deterministic Truth Principle*), all risk scores, BIS IS 11624:2019 penalties, ICAR-CSSRI soil classes, FAO-29 yield loss, SAR/RSC, and actuator commands are computed by deterministic code in `server/src/engine/`. The LLM only generates natural-language explanations in English, Hindi, or Gujarati and always degrades to deterministic fallbacks when offline.

### 2. Is this connected to real physical sensors in Gujarat?
**Not yet.** The software supports HTTP telemetry, MQTT (Mosquitto), and ChirpStack LoRaWAN webhooks (with persistent DB-backed frame-counter replay protection), and includes an ESP32 Arduino firmware template (`firmware/esp32_salinity_node/esp32_salinity_node.ino`). Physical hardware-in-the-loop (HIL) testing and field pilot deployment are documented next steps (`docs/PILOT_RUNBOOK.md`).

### 3. Are your ML models deployed in production?
**No.** The ML pipeline (`server/src/ml/mlPipeline.js`) is marked `EXPERIMENTAL` / `CANDIDATE_NOT_DEPLOYED`. Circular labels derived from the deterministic engine are blocked by default (`evaluationValid: false`), and all artifacts are trained only on synthetic/seeded data until real paired lab/field samples are collected.

### 4. Does a nearby farm salinity alert prove seawater is flowing between farms?
**No.** It is a Haversine proximity alert (`<= 5.0 km`). The UI explicitly notes: *"Proximity does not confirm hydraulic connection."*

### 5. Is the app secure for multiple farmers?
Yes, verified by automated tests: rotating HS256 JWT cookies (`jose`) with reuse detection, `scrypt` (`N=131072`) password hashing, RBAC (`FARMER`/`AGRONOMIST`/`ADMIN`), CSRF origin checks, and room-scoped Socket.IO broadcasts (`socketIsolation.e2e.mjs` confirms Farmer B receives `0` events for Farmer A's farm).

### 6. Are there known dependency or validation gaps?
Yes, tracked transparently in `docs/AUDIT_FINDINGS.md` and `docs/SECURITY_UPGRADE_PLAN.md`:
- `fastify@4`, `zod@3`, `react-router-dom@6`, and `vite@5` are on prior majors (audit fixes require major upgrades scheduled on isolated branches).
- `prom-client` is deprecated in favor of `@prometheus-io/client`.
- `StandardsValidation` agronomic constants await formal sign-off by a qualified Gujarat agronomist.
