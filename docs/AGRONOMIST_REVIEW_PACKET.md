# Salinity Shield AI — Agronomist Validation Review Packet

> **Generated:** `2026-12-22` | **Source:** `POSTGRESQL_LIVE` (`StandardsValidation` — `7` `PENDING` rows)  
> **Non-Commercial Prototype:** Coastal Gujarat Agricultural Decision-Support System (Bhavnagar, Jamnagar, Kutch)

---

## 1. Project Overview
**Salinity Shield AI** is a non-commercial, open-source coastal farmland decision-support prototype designed to protect farms in coastal Gujarat (Bhavnagar, Jamnagar, and Kutch) from root-zone salinization and brackish groundwater ingress. Unlike black-box AI chatbots, the platform enforces a **Deterministic Truth Principle**: all salinity risk scores (`0–100`), irrigation water classifications, soil reclamation rules, and crop yield-loss estimates are computed by deterministic JavaScript engines (`server/src/engine/riskEngine.js`, `economicsEngine.js`, `measurementMethodology.js`), while local LLMs (Ollama `qwen2.5:3b`/`7b`) are restricted to multilingual explanation in English, Hindi, and Gujarati. Before any physical sensor pilot or farmer-facing deployment, all `7` deterministic threshold groups below are marked **`PENDING`** in PostgreSQL and require independent review and sign-off by a qualified Gujarat agronomist.

---

## 2. Thresholds & Rules Under Review (`7` `StandardsValidation` Rows)

| # | `id` & `standardKey` | Current Value(s) in Code | Source Standard & Citation | Where Used in Engine | What the Agronomist Needs to Verify | Decision (`APPROVED` / `REJECTED` / `MODIFIED` + Corrected Value) |
|---:|---|---|---|---|---|---|
| 1 | `cmxvnews400005p5xzwqnei16` `KB-BIS-11624-2019` | `C1 <= 0.25`, `C2 <= 0.75`, `C3 <= 2.25`, `C4 > 2.25 dS/m`; `SUMMER`/`KHARIF` `ECiw >= 4.0` -> min `HIGH`; `waterLevel <= 1.5 m` -> `+10`; `FINE` clay with `ECiw > 2.25` or `RSC > 2.5` -> `+5` | **BIS IS 11624:2019** (Guidelines for the Quality of Irrigation Water, Bureau of Indian Standards) | `riskEngine.js` (`classifyIrrigationWaterBIS`, `calculateRisk`) | Confirm `C1–C4` cutoffs, monsoon/summer seasonal escalation at `4.0 dS/m`, and `+10` shallow water-table / `+5` fine-texture penalties for coastal Gujarat | `[ ] APPROVED` `[ ] REJECTED` `[ ] MODIFIED:` `__________` |
| 2 | `cmxvnewsh00015p5xrumk20pj` `KB-ICAR-CSSRI-SALINE` | `SALINE`: `soilEC >= 4.0 dS/m` AND `soilPH < 8.5` (and `ESP < 15`); Reclamation: leaching + subsurface drainage (**NO gypsum**) | **ICAR-CSSRI** Karnal / Regional Research Station Bharuch Saline Soil Reclamation Guidelines | `riskEngine.js` (`classifySoilICAR`), `landReclamationAgent.js` | Confirm `ECe >= 4.0 dS/m` and `pH < 8.5` cutoff and verify strict **no-gypsum** rule on purely saline soils | `[ ] APPROVED` `[ ] REJECTED` `[ ] MODIFIED:` `__________` |
| 3 | `cmxvnewsl00025p5xu2rf11je` `KB-ICAR-CSSRI-SODIC` | `SODIC`: `soilPH >= 8.5` OR `ESP >= 15` (with `soilEC < 4.0`); `SALINE_SODIC`: `soilEC >= 4.0` AND (`soilPH >= 8.5` OR `ESP >= 15` OR `RSC > 2.5`); Gypsum advised only when sodic | **ICAR-CSSRI** Sodic & Saline-Sodic Soil Management Guidelines | `riskEngine.js` (`classifySoilICAR`), `actionPolicyEngine.js` | Confirm `pH >= 8.5`, `ESP >= 15`, and `RSC > 2.5 meq/L` thresholds for coastal Vertisols/Inceptisols in Gujarat | `[ ] APPROVED` `[ ] REJECTED` `[ ] MODIFIED:` `__________` |
| 4 | `cmxvnewsn00035p5xa214go9s` `KB-FAO-29-MAAS-HOFFMAN` | Crop `(EC_t dS/m, slope % per dS/m)`: Groundnut `(3.2, 29.0)`, Rice `(3.0, 12.0)`, Bajra `(4.5, 10.0)`, Wheat `(6.0, 7.1)`, Cotton `(7.7, 5.2)`, Barley `(8.0, 5.0)`. Plus **GoI 2026–27 MSP** (`economicsEngine.js`): Groundnut `₹7,517/q`, Cotton `₹8,267/q`, Wheat `₹2,585/q`, Rice `₹2,441/q`, Bajra `₹2,900/q` (provisional) | **FAO Irrigation & Drainage Paper 29** (Maas & Hoffman, 1977) + **CACP / GoI MSP 2026–27** | `riskEngine.js` (`FAO_CROP_SALT_TOLERANCE`, `estimateCropYieldLoss`), `economicsEngine.js` (`GUJARAT_CROP_ECONOMICS`) | Confirm `(EC_t, slope)` applicability to local Gujarat varieties (e.g., G.Cot, GG-20 Groundnut, GHB Bajra) and provisional Bajra/Mustard reference prices | `[ ] APPROVED` `[ ] REJECTED` `[ ] MODIFIED:` `__________` |
| 5 | `cmxvnewsp00045p5xwlebw6hc` `KB-ECA-ECE-CONVERSION` | Bulk apparent sensor `ECa` is **never** silently treated as lab saturated-paste `ECe`; flagged `UNCALIBRATED` until site-specific regression exists | **FAO-29 / ICAR-CSSRI** Sensor Calibration Protocol | `measurementMethodology.js` (`evaluateMeasurementMethodology`), `iotService.js` | Confirm distinction between bulk `ECa` and lab `ECe` and moisture/temperature (`25 °C`, `2%/°C`) compensation assumptions | `[ ] APPROVED` `[ ] REJECTED` `[ ] MODIFIED:` `__________` |
| 6 | `cmxvnewsr00055p5xsb2ccgno` `ECa_to_ECe_conversion` | Minimum **10 paired** `(sensor ECa, lab ECe)` samples within `+/-24h` window required to fit OLS `ECe = slope * ECa + intercept` | **ICAR-CSSRI / Site-Specific Calibration Protocol** (`docs/templates/lab_samples_template.csv`) | `v2.routes.js` (`fitEcaToEceCalibration`), `readingPipeline.js` | Confirm `n >= 10` pairs and `+/-24h` pairing window are sufficient for coastal Gujarat soil textures | `[ ] APPROVED` `[ ] REJECTED` `[ ] MODIFIED:` `__________` |
| 7 | `cmxvnewst00065p5xyxr1uki9` `risk_thresholds_2026` | Weights: `0.45 * soilEC + 0.35 * groundwaterEC + 0.20 * tds`; Band thresholds: `LOW < 25`, `MEDIUM 25–49`, `HIGH 50–74`, `CRITICAL >= 75`; Sub-score cutoffs `soilEC (2/4/8)`, `gwEC (1.5/3/6)`, `tds (1000/2000/4000)` | **Salinity Shield AI Composite Index (2026)** synthesized from BIS IS 11624 & ICAR-CSSRI | `riskEngine.js` (`WEIGHTS`, `THRESHOLDS`, `calculateRisk`) | Confirm `45/35/20` weighting and `25/50/75` risk band cutoffs align with field urgency for irrigation shutoff & farmer alerts | `[ ] APPROVED` `[ ] REJECTED` `[ ] MODIFIED:` `__________` |

---

## 3. Reviewer Sign-Off Block

- **Reviewer Full Name:** `__________________________________________________`
- **Institution / Station:** `__________________________________________________`
- **Designation / Specialization:** `__________________________________________________`
- **Review Date (YYYY-MM-DD):** `______________________`
- **Email / Contact:** `__________________________________________________`
- **Signature:** `__________________________________________________`

---

## 4. Platform Export & Apply Workflow (Post-Review)
1. **Export current `PENDING` rows:**
   ```bash
   node server/scripts/export-agronomist-validation.mjs --csv > agronomist-review.csv
   node server/scripts/export-agronomist-validation.mjs --json > agronomist-review.json
   # Or via REST API: GET /api/validation/export?format=csv|json
   ```
2. **Apply agronomist-reviewed JSON via API (`AGRONOMIST` or `ADMIN` role):**
   ```bash
   node server/scripts/apply-agronomist-reviews.mjs --file agronomist-reviewed.json --url http://localhost:5000 --email agro@example.org --password '<password>'
   ```
   *(Or directly via `PUT /api/validation/:id` with `{ "status": "APPROVED" | "REJECTED", "reviewerName": "...", "reviewerOrg": "...", "notes": "..." }`.)*
