# IOT ARCHITECTURE — SALINITY SHIELD AI

**Target Field Pipeline:**
`Sensors (Soil EC, GW EC, TDS, pH, Moisture) -> ESP32 -> LoRaWAN -> Gateway -> ChirpStack -> Mosquitto MQTT -> Fastify IoT Ingestion -> PostgreSQL -> Risk Engine -> 6-Agent Orchestrator -> Dashboard`

- **Device Authentication:** Per-device API keys generated on `POST /api/iot/devices`, stored as SHA-256 hashes (`IotDevice.apiKeyHash`), validated via `x-device-key` header or MQTT payload, and revocable via `PUT /api/iot/devices/:deviceId/revoke`.
- **Offline & Duplicate Handling:** Preserves edge timestamps, rejects timestamps >1h in the future, and deduplicates `(farmId, deviceId, timestamp)` retries without inserting duplicate readings.
- **Source Provenance:** Strictly separates `SENSOR` (real hardware), `MANUAL` (farmer entry), and `SIMULATOR` (synthetic demo).
- **Hardware Status:** Software ingestion and MQTT adapter are implemented; **physical ESP32/LoRaWAN hardware has not been connected or field-tested yet.**
