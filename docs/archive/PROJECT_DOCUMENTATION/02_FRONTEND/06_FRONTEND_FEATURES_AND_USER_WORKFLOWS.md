# 06 – FRONTEND FEATURES AND USER WORKFLOWS

**Audit Date:** 2026-11-28  
**Scope:** End-to-end user-facing workflows in `client/src/`.

---

## Implemented Workflows
1. **Dashboard Triage (`/`):** Loads farms via `useFarms()`, ranks highest-risk farm in `SituationHero`, displays AI provider status (`AI Online (qwen2.5:3b)` / `AI Fallback Mode`), and plots farms on `LeafletRiskMap` (**VERIFIED**).
2. **Farm Inspection (`/farms/:id`):** Users switch across 9 tabs (`Overview`, `Digital Twin`, `Risk Explained`, `Charts`, `AI Advisory`, `Alerts`, `Agent Activity`, `Manual Entry`, `Chat`) (**VERIFIED**).
3. **Alert Management (`/alerts`):** Fetches all `ACTIVE` and `RESOLVED` alerts via `GET /api/alerts`, filters by farm/status, and resolves incidents via `PUT /api/alerts/:id/resolve` (**VERIFIED**).
4. **AI Farm Advisor (`/advisory` & `⌘K` CommandBar):** Users select a farm and language (`en`, `hi`, `gu`), click suggested questions or `⌘K` commands, view persisted multi-turn history, and clear conversations with `Clear` (**VERIFIED**).
5. **Sensor Simulation (`/simulator` & `/monitoring`):** Sends `source: 'SIMULATOR'` readings through `POST /api/readings` and watches live Socket.IO updates on `LiveMonitoring` (**VERIFIED**).

## Missing Frontend Workflows
- No dedicated Login/Register UI page or farm Delete button in `FarmsList.jsx` (though `api.farms.delete(id)` and `/api/auth/*` exist on the backend).
