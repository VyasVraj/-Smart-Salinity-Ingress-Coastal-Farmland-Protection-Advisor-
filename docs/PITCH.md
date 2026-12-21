# Salinity Shield AI — Pitch Summary (Hackathon / Funding Ready)

## Problem
Coastal farmland across Gujarat (Bhavnagar, Jamnagar, Kutch) faces rising soil and groundwater salinity due to seawater intrusion and over-pumping. Farmers often discover salinity only after visible crop stress and yield loss, and most digital advisories are English-only or rely on ungrounded AI estimates.

## Solution
**Salinity Shield AI** is a full-stack coastal farmland protection prototype built on three principles:
1. **Deterministic Agronomic Truth:** Risk scores (`0–100`), water classification (BIS IS 11624:2019), soil class (ICAR-CSSRI), FAO-29 yield loss, SAR/RSC, and 2026–27 MSP economics are calculated purely in deterministic backend engines — **never by an LLM**.
2. **Multilingual Local AI Advisory:** Eight specialist AI modules (Ollama `qwen2.5:3b` + deterministic fallbacks) explain deterministic facts in **English, Hindi, and Gujarati** with domain gating and knowledge-base citations.
3. **Hardware-Ready Closed-Loop Safety:** HTTP, MQTT, and LoRaWAN telemetry ingestion (with PostgreSQL-backed replay protection) feeds a 3-stage defense policy engine (`CONTAIN` / `EVACUATE` / `RECOVER` / `PREEMPT` / `SAFETY_FAULT`) with human-in-the-loop `APPROVE_TO_ACT` defaults and hardware interlocks.

## Current Verified Proof (No Inflated Claims)
- **Software Verification:** All server test suites in `npm run test:all`, `domainClassifier.eval.mjs` (`30/30` EN/HI/GU intent gate), and `client` Vite PWA production build pass.
- **Security & Privacy:** `jose` HS256 JWT + rotating `RefreshToken` reuse detection, `scrypt` (`N=131072`), room-scoped Socket.IO isolation, consent tracking, export/deletion endpoints, and encrypted DB backup/restore scripts.
- **Honest Gaps (Planned Pilot):** Physical ESP32/relay hardware is **template only (not HIL-tested)**; `StandardsValidation` thresholds are **PENDING agronomist sign-off**; live Ollama generation quality evaluation and VPS deployment have **not yet been executed**.

## Ask / Next Milestone
Support for a **14-day single-borewell field pilot** in Bhavnagar/Jamnagar with paired lab ECe sampling and Gujarat agronomist review of `StandardsValidation`.
