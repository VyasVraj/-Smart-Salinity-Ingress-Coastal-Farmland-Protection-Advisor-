# IOT IMPLEMENTATION STATUS

**Target Pilot Region:** Coastal Gujarat (Bhavnagar, Jamnagar, Kutch)  
**Architecture:** `Sensors -> ESP32 -> LoRaWAN -> Gateway -> ChirpStack -> Mosquitto MQTT -> Fastify IoT Ingestion -> PostgreSQL -> Risk Engine -> 6-Agent Orchestrator -> Dashboard`

---

## Component Status

| Component | Status | Details |
|---|---|---|
| `IotDevice` Prisma Model & Migration | **Implemented & Tested** | Unique `deviceId`, `farmId` relation, hashed `apiKeyHash`, `status` (`ACTIVE`/`INACTIVE`/`REVOKED`), `batteryLevel`, `signalRssi`, `lastSeenAt` |
| `iotService.js` (Validation & Ingestion) | **Implemented & Tested** | Range validation (`soilEC`, `groundwaterEC`, `tds`, `soilPH`, `moisture`, `waterLevel`), outlier flags, future-timestamp rejection (>1h), offline duplicate timestamp deduplication |
| `iot.routes.js` (`POST /api/iot/telemetry`, `/api/iot/devices`) | **Implemented & Tested** | Tested with valid device key (201), invalid key (401), and duplicate offline retry (200 `duplicate: true`) |
| `mqttAdapter.js` (Mosquitto / ChirpStack) | **Implemented (Software)** | Connects when `MQTT_ENABLED=true`, ignores retained messages, validates topic `salinity-shield/devices/<deviceId>/telemetry`, reconnects every 5s |
| `SensorSimulator.jsx` | **Implemented & Tested** | Clearly labeled `source: 'SIMULATOR'`, flows through real `POST /api/readings` pipeline |
| Physical ESP32 / RS485 / LoRaWAN / ChirpStack Hardware | **NOT TESTED (Hardware-Dependent)** | No physical sensors, ESP32 nodes, or LoRaWAN gateways are connected or tested in this environment |

## Unverified Hardware Assumptions
- RS485/Modbus register calibration curves for specific EC/TDS probes must be calibrated in field trials.
- LoRaWAN ADR/spreading factor range along coastal Gujarat terrain requires on-site RF survey.
- Solar/battery autonomy and IP67 enclosure durability are not verified in software.
