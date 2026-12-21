# Salinity Shield AI — 3-Minute Live Demo Script

## 0:00–0:30 — Problem & Architecture
- Coastal Gujarat farms face silent soil and groundwater salinization from seawater ingress.
- Existing tools either wait for late lab tests or let LLMs hallucinate risk math.
- **Our principle:** *Deterministic Agronomic Truth + Closed-Loop Safety + Local Multilingual AI Explanation.*

## 0:30–1:15 — Live Dashboard & Explainable Risk
- Show **Dashboard** (`/`): 4 Gujarat coastal farms across Bhavnagar, Jamnagar, and Kutch.
- Click into **Bhavnagar A**: show exact additive risk breakdown (`45%` Soil EC + `35%` Groundwater EC + `20%` TDS + BIS shallow-water-table/fine-clay penalties) and FAO Maas-Hoffman yield loss.
- Point out honest provenance badges (`SIMULATOR DATA` vs `SENSOR`).

## 1:15–2:00 — Proximity Alert & Multilingual Advisor
- Trigger a high groundwater EC spike in **Sensor Simulator** (`/simulator`).
- Show the **Dashboard** proximity alert banner for **Bhavnagar Inland Neighbor — D** (~2.5 km away), explicitly noting *"Proximity does not confirm hydraulic connection."*
- Open **AI Farm Advisor** (`/advisory`), switch between **English, Hindi, and Gujarati**, show grounded knowledge-base citations and domain-gate rejection of non-farm queries.

## 2:00–2:45 — Safety-Interlocked Closed-Loop Control
- Show **Sensor Simulator** Digital Twin: borewell pump stops *before* intake sluice closes (`CONTAIN`), `manualOverride` blocks automated commands, and `FULL_AUTO` is strictly opt-in and audit-logged.

## 2:45–3:00 — Honest Status & Next Step
- Software stack is verified (`npm run test:all` + `vite build`).
- Next milestone: 14-day single-borewell pilot (`docs/PILOT_RUNBOOK.md`) + Gujarat agronomist sign-off of `StandardsValidation`.
