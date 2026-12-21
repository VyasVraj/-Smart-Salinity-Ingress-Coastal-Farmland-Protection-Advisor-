# 27 – SENSOR INVENTORY AND DATA DICTIONARY

**Audit Date:** 2026-11-28  
**Sources:** `server/src/validation/schemas.js`, `server/prisma/schema.prisma`

---

| Measurement | Field | Type | Unit | Valid Range | Outlier Flag | Risk Engine Used | HW Status |
|---|---|---|---|---|---|---|---|
| Soil Electrical Conductivity | `soilEC` | `Float` | `dS/m` | `0 – 50` | `> 25` | Yes (`0.45`) | **NOT VERIFIED** |
| Groundwater EC | `groundwaterEC` | `Float` | `dS/m` | `0 – 50` | `> 25` | Yes (`0.35`) | **NOT VERIFIED** |
| Total Dissolved Solids | `tds` | `Float` | `ppm` | `0 – 50000` | — | Yes (`0.20`) | **NOT VERIFIED** |
| Soil pH | `soilPH` | `Float` | `pH` | `3 – 11` | `< 4` or `> 9.5` | Qualitative | **NOT VERIFIED** |
| Soil Moisture | `moisture` | `Float` | `%` | `0 – 100` | — | No (display/AI) | **NOT VERIFIED** |
| Water Level | `waterLevel` | `Float` | `m` | `0 – 50` | — | No (display/AI) | **NOT VERIFIED** |
| Device Battery / RSSI | `batteryLevel`, `signalRssi` | `Float`/`Int` | `%` / `dBm` | `0–100` / `-150–0` | — | No (`IotDevice`) | **NOT VERIFIED** |
| Soil/Water Temp, Rainfall | — | — | — | — | — | — | **NOT IMPLEMENTED** |
