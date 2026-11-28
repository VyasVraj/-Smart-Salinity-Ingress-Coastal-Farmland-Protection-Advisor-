# 24 – ANALYTICS AND FORECASTING REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/engine/{forecastEngine,whatIfEngine,riskExplainer}.js`, `server/src/routes/analytics.routes.js`

---

1. **Forecast Engine (`forecastEngine.js`):** Requires `>= 5` readings; computes OLS linear regression (`slope`, `intercept`, `r2`) on `soilEC`, `groundwaterEC`, and `tds`; projects 7, 30, and 90 days; calculates `timeToCriticalDays`. `BUG-014` fixed: caps `readingsPerDay = 1` when `rawDaySpan < 1` day (**VERIFIED** in `migrationRegression.test.mjs`).
2. **What-If Engine (`whatIfEngine.js`):** Models 5 deterministic scenarios (`CONTINUE_CURRENT`, `SWITCH_CROP`, `IMPROVE_IRRIGATION`, `IMPROVE_DRAINAGE`, `COMBINED`) using fixed EC/TDS multipliers + `generateChatAI()` explanation (**VERIFIED**).
3. **Risk Explainer (`riskExplainer.js`):** Breaks down `soilECContrib` (`0.45`), `gwECContrib` (`0.35`), and `tdsContrib` (`0.20`). `BUG-015` fixed: `Salinity Trend` and `Soil pH` are marked `isQualitativeModifier: true, contribution: 0` so factor contributions sum exactly to `riskScore` (**VERIFIED**).
4. **Geospatial Map (`GET /api/map/risk`):** Aggregates latest farm risk & district summaries (**VERIFIED**).
