# Salinity Shield AI — Demo-Day Checklist

## 1. Startup Commands (In Exact Order)
1. **Start PostgreSQL 16** (ensure service is running on `localhost:5432`).
2. **Pull & Start Local Ollama (Optional — Fallback Works Offline):**
   ```bash
   ollama pull qwen2.5:3b
   ollama serve
   ```
3. **Apply Migrations & Seed Demo Data (from `server/`):**
   ```bash
   cd server
   npx prisma migrate deploy
   node prisma/seed.js
   ```
4. **Start Backend & Frontend (from repo root):**
   ```bash
   npm run dev:server
   # In a second terminal:
   npm run dev:client
   ```
5. **Run Demo-Day Preflight:**
   ```bash
   npm run demo:check
   ```
   Expected: `Summary: READY` (exit `0`; `WARN` on Ollama is safe).

---

## 2. Demo Login (Local Demo Only)
- See `docs/DEMO.md` for the local `demo@salinityshield.ai` credentials (`NODE_ENV !== 'production'`).

---

## 3. What to Say About Pending External Items
- **Agronomist Sign-Off (`SCI-A01`):** `7` `StandardsValidation` rows are extracted and ready in `docs/AGRONOMIST_REVIEW_PACKET.md` awaiting ICAR-CSSRI review.
- **Physical Hardware & HIL:** ESP32 firmware compiles cleanly (`83%` flash / `15%` RAM); physical probes and relay HIL tests are queued for the 14-day pilot (`docs/PILOT_RUNBOOK.md`).
- **Twilio / DLT & Legal:** Mock notification dispatch is tested; live SMS/WhatsApp awaits TRAI DLT approval and counsel review of `/privacy`.

---

## 4. If Ollama Is Slow or Offline
- Do not panic: **deterministic localized fallbacks** (EN / HI / GU) with top-3 `AGRI_KNOWLEDGE_BASE` citations activate automatically when Ollama times out or is unreachable (`isFallback: true`).

---

## 5. 5-Minute Recovery Plan
1. Reset seeded demo data cleanly via `POST /api/demo/reset` (as `ADMIN`), or re-seed locally:
   ```bash
   cd server
   ALLOW_SEED_RESET=true node prisma/seed.js
   ```
2. Restart the backend (`npm run dev:server`) and re-run `npm run demo:check`.
