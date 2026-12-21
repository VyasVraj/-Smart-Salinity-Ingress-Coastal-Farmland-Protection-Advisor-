# 26 – IOT SYSTEM ARCHITECTURE REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/iot/{iotService,mqttAdapter}.js`, `server/src/routes/iot.routes.js`, `mosquitto/config/mosquitto.conf`

---

## Implemented vs. Planned Architecture
```text
[ESP32 + Sensors] ─▶ [LoRaWAN Gateway] ─▶ [ChirpStack] ─▶ [Mosquitto MQTT] ─▶ [Fastify IoT Ingestion] ─▶ [PostgreSQL + Risk + AI]
   (Planned/HW)         (Planned/HW)        (Planned)      (Configured)        (VERIFIED HTTP)         (VERIFIED)
```
- **HTTP Ingestion (`POST /api/iot/telemetry`):** **VERIFIED** (device key auth, payload validation, outlier flags, offline duplicate dedup).
- **MQTT Adapter (`mqttAdapter.js`):** **IMPLEMENTED** (`MQTT_ENABLED=false` by default; `mqtt` npm package is optional; live Mosquitto broker **NOT VERIFIED**).
- **Physical Hardware (ESP32 / LoRaWAN / ChirpStack):** **NOT VERIFIED** (no physical devices connected).
