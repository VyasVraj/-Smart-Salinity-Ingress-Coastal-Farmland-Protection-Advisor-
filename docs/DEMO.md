# Salinity Shield AI — Local Demo Guide

> **Note:** Demo accounts and virtual sensor readings are for **development / showcase environments only** (`NODE_ENV !== 'production'`). Never run `prisma/seed.js` with demo accounts in production; use `server/scripts/create-admin.mjs` instead.

## 1. Prerequisites
- Node.js 24+ and PostgreSQL 16 running locally.
- `server/.env` configured (copied from `server/.env.example`) with `DATABASE_URL` and `JWT_SECRET`.
- Optional: local Ollama running `qwen2.5:3b` (the app works cleanly in deterministic fallback mode when Ollama is offline).

## 2. Database Setup & Seed
```bash
cd server
npx prisma migrate deploy
node prisma/seed.js
```
- **Local Demo Login (local demo only, never in production):** `demo@salinityshield.ai` / `DemoFarmer123!` (created by `prisma/seed.js` only when `NODE_ENV` is `development`/`test`, or when `ALLOW_DEMO_SEED=true` and `DEMO_PASSWORD` are explicitly set).

Seeded demo farms:
1. **Coastal Farm — Bhavnagar A** (`21.4627, 72.1525`, Cotton, `4.5 ha`, `APPROVE_TO_ACT`)
2. **Delta Farm — Jamnagar B** (`22.4707, 70.0577`, Groundnut, `6.2 ha`, `ADVISORY_ONLY`)
3. **Rann Farm — Kutch C** (`22.8329, 69.3534`, Bajra / Pearl Millet, `8.0 ha`, `ADVISORY_ONLY`)
4. **Bhavnagar Inland Neighbor — D** (`21.4802, 72.1686`, ~2.56 km from Bhavnagar A, Groundnut, `3.5 ha`, `APPROVE_TO_ACT`)

## 3. Start Backend & Frontend
```bash
# Terminal 1 (from repo root)
npm run dev:server

# Terminal 2 (from repo root)
npm run dev:client
```
Open `http://localhost:5173`.

## 4. Clean 4-Flow Demo Path
1. **Monitoring & Risk Attribution:** Open **Dashboard** (`/`) → inspect Live Risk Map, AI Insight card, and Farm Health; open **Bhavnagar A** to show deterministic `0.45/0.35/0.20` risk breakdown + BIS penalties.
2. **Nearby High-Salinity Proximity Alert:** Open **Sensor Simulator** (`/simulator`) → trigger a groundwater EC surge on **Bhavnagar A** → return to Dashboard to show the proximity alert on **Bhavnagar Inland Neighbor — D** (~2.5 km away).
3. **Multilingual AI Farm Advisor:** Open **AI Farm Advisor** (`/advisory`) → switch Advisory Language between **English / हिंदी / ગુજરાતી**, ask a farm question (and an unrelated question to show domain gating).
4. **Closed-Loop Safety Policy:** Open **Sensor Simulator** (`/simulator`) → show `CONTAIN` (pump stops before sluice valve closes), `APPROVE_TO_ACT` approval flow, and `manualOverride` interlock blocking automation.
