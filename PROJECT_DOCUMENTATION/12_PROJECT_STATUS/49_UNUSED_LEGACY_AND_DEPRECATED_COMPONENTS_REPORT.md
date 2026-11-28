# 49 – UNUSED, LEGACY AND DEPRECATED COMPONENTS REPORT

**Audit Date:** 2026-11-28  

---

| Component / File | Location | Classification | Details |
|---|---|---|---|
| `coastal-advisor-flow-main/` | Repo root | **UNUSED** | Leftover TanStack Start + shadcn-ui + React 19 template; not referenced by `client/` or `server/`. |
| `client/update.js` | `client/update.js` | **UNUSED** | One-off Node script that previously patched `index.css`; not part of build or runtime. |
| `GoogleRiskMap.jsx` | `client/src/components/GoogleRiskMap.jsx` | **IMPLEMENTED / UNUSED** | Optional Google Maps alternative to `LeafletRiskMap.jsx`; requires `VITE_GOOGLE_MAPS_API_KEY`. |
| `graniteExplanation` JSON key | `analytics.routes.js`, `ExplainableRiskScore.jsx`, `WhatIfPage.jsx` | **DEPRECATED** | Retained as a backward-compatible alias alongside `aiExplanation`. |
| `GraniteStatusBadge` symbol | `client/src/pages/Dashboard.jsx` | **DEPRECATED** | Internal React function name only; UI displays `"AI Online (qwen2.5:3b)"` / `"AI Fallback Mode"`. |
| `watsonxClient.js`, `graniteService.js`, `graniteTest.mjs` | Deleted from `server/src/` | **DEPRECATED (Removed)** | Removed during Phase 2 IBM migration. |
