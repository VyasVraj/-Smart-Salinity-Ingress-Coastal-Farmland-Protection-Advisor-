# 33 – SECRETS AND ENVIRONMENT CONFIGURATION REPORT

**Audit Date:** 2026-11-28  
**Sources:** `.gitignore`, `server/.env.example`, `client/.env.example`, `server/src/config/env.js`

---

- **Git Tracking:** `.env` files are excluded by `.gitignore`. No secrets are hardcoded in source files (`JWT_SECRET` has a dev-only fallback and throws if unset when `NODE_ENV=production`).
- **IBM Secrets Removed:** `IBM_WATSON_API_KEY` and `IBM_PROJECT_ID` were removed from `server/.env` and `server/.env.example`.
- **Browser Safety:** Only `VITE_GOOGLE_MAPS_API_KEY` / `VITE_API_URL` are client-side; AI URLs, DB URLs, `JWT_SECRET`, and device `apiKeyHash` remain strictly server-side (**VERIFIED**).
