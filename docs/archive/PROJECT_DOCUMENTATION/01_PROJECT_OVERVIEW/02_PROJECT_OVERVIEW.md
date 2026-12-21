# 02 – PROJECT OVERVIEW

**Audit Date:** 2026-11-28  
**Branch / Baseline Commit:** `migration/open-source-ai-iot` (from `3d1ab1f`)  
**Scope:** Complete functional, architectural, and operational overview of Salinity Shield AI.

---

## 1. Objective & Problem Statement
Coastal districts of Gujarat — **Bhavnagar, Jamnagar, and Kutch** — experience seawater ingress into groundwater and agricultural soils. Rising Soil EC, Groundwater EC, and TDS degrade soil structure and reduce crop yields. **Salinity Shield AI** provides real-time monitoring, deterministic risk scoring, six-agent AI advisory, multilingual alerts (English, Hindi, Gujarati), forecasting, and what-if planning.

## 2. Target Users & Use Cases
- **Coastal Farmers (`FARMER`):** Monitor farm salinity, receive alerts in English/Hindi/Gujarati, ask contextual questions in the AI Farm Advisor.
- **Agronomists (`AGRONOMIST`):** Review multi-farm risk heatmaps, explainable risk breakdowns, crop/irrigation/reclamation plans, and forecasts.
- **System Administrators (`ADMIN`):** Manage farms, IoT device keys, alerts, and user access.

## 3. Core Technologies & Architecture
- **Frontend:** React 18, Vite, Tailwind CSS, TanStack Query, Recharts, Leaflet, Socket.IO Client (**VERIFIED**).
- **Backend:** Node.js (`v24.18.0`), Fastify (`4.28.1`), Socket.IO (`4.7.5`), Prisma ORM (`5.22.0`), Zod (`3.23.8`) (**VERIFIED**).
- **Database:** PostgreSQL 16 (`salinity_shield`) with tracked Prisma migrations (**VERIFIED**).
- **AI Runtime:** Provider-independent `AIProvider` layer using local **Ollama** (`qwen2.5:3b`) with deterministic fallbacks (**VERIFIED**; `FarmerAlertAgent(gu)` **PARTIAL**).
- **IoT Layer:** Authenticated `/api/iot/telemetry` HTTP ingestion + optional Mosquitto MQTT adapter (**IMPLEMENTED**; physical hardware **NOT VERIFIED**).

## 4. Known Limitations
1. Physical ESP32/LoRaWAN/ChirpStack hardware is not connected or field-tested.
2. Docker Compose deployment files exist but were not executed locally (`docker` CLI absent).
3. `qwen2.5:3b` Gujarati JSON generation fell back to the localized Gujarati fallback; `qwen2.5:7b` is recommended on 8 GB+ VRAM hosts.
4. `npm audit` retains 5 server and 4 client major-version vulnerabilities.

**Related Reports:** [01_PROJECT_STRUCTURE_REPORT.md](./01_PROJECT_STRUCTURE_REPORT.md), [51_COMPLETE_SYSTEM_WORKFLOW_REPORT.md](../13_FINAL_AUDIT/51_COMPLETE_SYSTEM_WORKFLOW_REPORT.md)
