# 19 – SIX AI AGENTS COMPLETE DOCUMENTATION

**Audit Date:** 2026-11-28  
**Sources:** `server/src/ai/agents/*.js`

---

| # | Agent | File | Output Type | Live `qwen2.5:3b` Result | Fallback | Status |
|---|---|---|---|---|---|---|
| 1 | Soil & Groundwater Monitoring | `agents/monitoringAgent.js` | `MONITORING` | `isFallback=false` (2,391 ms) | Deterministic summary | **VERIFIED** |
| 2 | Salinity-Resistant Crop Advisory | `agents/cropAdvisoryAgent.js` | `CROP` | `isFallback=false` (5,732 ms) | Gujarat salt-tolerant crops | **VERIFIED** |
| 3 | Irrigation Advisory | `agents/irrigationAgent.js` | `IRRIGATION` | `isFallback=false` (3,563 ms) | Water quality & drainage | **VERIFIED** |
| 4 | Land Reclamation | `agents/landReclamationAgent.js` | `RECLAMATION` | `isFallback=false` (2,417 ms) | Phased reclamation steps | **VERIFIED** |
| 5 | Farmer Alert | `agents/farmerAlertAgent.js` | `ALERT` (`en`/`hi`/`gu`) | `en` (1,513 ms) & `hi` (4,074 ms) `isFallback=false`; `gu` fell back (8,878 ms) | Localized `en`/`hi`/`gu` | **PARTIAL** |
| 6 | Coastal Farmland Health | `agents/coastalFarmlandHealthAgent.js` | `HEALTH_SUMMARY` | `isFallback=false` (2,291 ms) | Deterministic health score | **VERIFIED** |

All six agents use `generateStructuredAI()` with Zod validation and never perform numerical risk arithmetic.
