# MIGRATION BASELINE REPORT

**Project:** Salinity Shield AI — Smart Salinity Ingress & Coastal Farmland Protection Advisor  
**Baseline Branch:** `main` (`3d1ab1f`) → Migration Branch: `migration/open-source-ai-iot`  
**Date:** 2026-11-28  

---

## 1. Environment & Hardware Baseline
- **OS:** Windows (`win32`)
- **Node.js:** `v24.18.0` | **npm:** `11.16.0`
- **System RAM:** 15.6 GB (`16,763,248,640` bytes)
- **GPU:** NVIDIA GeForce RTX 5060 Laptop GPU (8 GB VRAM) + Intel UHD Graphics
- **PostgreSQL:** `localhost:5432`, database `salinity_shield` (reachable, populated via `prisma db push` + `seed.js`; `No migration found in prisma/migrations`)
- **Ollama:** Not installed at baseline (installation initiated via `winget`)

## 2. Package & Dependency Baseline
- **Root (`package.json`):** `concurrently` `^10.0.5`
- **Server (`server/package.json`):** `@fastify/cors` `^9.0.1`, `@prisma/client` `^5.22.0`, `dotenv` `^16.4.5`, `fastify` `^4.28.1`, `socket.io` `^4.7.5`, `zod` `^3.23.8`, `nodemon` `^3.1.9`, `prisma` `^5.22.0`
- **Client (`client/package.json`):** `@tanstack/react-query` `^5.56.2`, `@vis.gl/react-google-maps` `^1.9.0`, `leaflet` `^1.9.4`, `lucide-react` `^0.441.0`, `react` `^18.3.1`, `react-dom` `^18.3.1`, `react-router-dom` `^6.26.2`, `recharts` `^2.12.7`, `socket.io-client` `^4.7.5`, `vite` `^5.4.5`, `tailwindcss` `^3.4.11`

## 3. Baseline Build, Test & Security Status
- **Frontend Build (`cd client && npm run build`):** PASS (3.18s; CSS `@import` order warning in `index.css`; >500 kB chunk warning).
- **Prisma Validate (`cd server && npx prisma validate`):** PASS.
- **Prisma Migrate Status:** FAIL/UNTRACKED (`No migration found in prisma/migrations`).
- **Risk Engine Tests (`node server/src/tests/riskEngine.test.js`):** PASS (14/14).
- **AI Provider at Baseline:** IBM watsonx.ai (`ibm/granite-4-h-small`), working for English agents & chat, failing JSON truncation on Hindi/Gujarati `FarmerAlertAgent` and plain-text analytics prompts.
- **`npm audit` Baseline:**
  - `server`: 12 vulnerabilities (1 critical, 9 high, 2 moderate)
  - `client`: 6 vulnerabilities (2 high, 4 moderate)

## 4. Known Baseline Bugs (`BUG-001` through `BUG-018`)
All 18 bugs documented in `PROJECT_AUDIT_REPORT.md` are present at baseline, including:
- `BUG-001`: Analytics plain-text prompts fail `callGranite()` JSON parsing.
- `BUG-002`: `FarmerAlertAgent` truncates Hindi/Gujarati JSON at 400 tokens.
- `BUG-003`: `readingPipeline.js` fetches oldest 10 readings instead of latest 10.
- `BUG-004`: Socket.IO emits duplicate events (room + global).
- `BUG-005`: `Dashboard.jsx` calls non-existent `api.health.granite` and `api.analytics.health`.
- `BUG-006`–`BUG-018`: Mojibake, mobile layout overflow/crushed chat, missing `DELETE /api/farms/:id`, `PUT` 500 on missing ID, empty `HEALTH_SUMMARY` card, stuck `RUNNING` `AgentRun`, broken Alert Center resolved filter, disconnected suggested questions & `⌘K`, forecast burst inflation, risk explainer mismatch, `/readings` oldest-first order, missing auth/rate-limits, unrounded floats & CSS `@import`.
