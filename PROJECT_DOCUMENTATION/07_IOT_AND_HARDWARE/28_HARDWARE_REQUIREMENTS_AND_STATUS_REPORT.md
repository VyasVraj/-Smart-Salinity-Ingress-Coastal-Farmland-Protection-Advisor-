# 28 – HARDWARE REQUIREMENTS AND STATUS REPORT

**Audit Date:** 2026-11-28  

---

| Category | Item | Classification | Status |
|---|---|---|---|
| Controller | ESP32-S3 / ESP32 DevKit + RS485 transceiver | Required for pilot | **NOT VERIFIED** |
| Sensors | Industrial RS485 Soil EC/Moisture/pH probe + Groundwater EC/TDS probe + Ultrasonic/pressure water level | Required for pilot | **NOT VERIFIED** |
| Comms & Gateway | LoRaWAN node (SX1262/RFM95, 865–867 MHz IN865 band) + IP67 LoRaWAN Gateway + ChirpStack | Required for pilot | **NOT VERIFIED** |
| Power & Enclosure | 12V Solar panel + LiFePO4 battery + MPPT charger + IP67 UV enclosure + EC calibration standards (1.413 / 12.88 mS/cm) | Required for pilot | **NOT VERIFIED** |
| Server Hardware | 4 vCPU, 16 GB RAM, 50 GB SSD (optional 6–8 GB VRAM GPU for <3s Ollama inference) | Confirmed (local dev host: 15.6 GB RAM, RTX 5060 Laptop GPU) | **VERIFIED** (dev host) |

*Note:* The project currently owns **zero** confirmed physical IoT field hardware; all sensor tests used software telemetry and `SensorSimulator`.
