# 37 – BUILD AND EXECUTION COMMANDS GUIDE

**Audit Date:** 2026-11-28  
**Sources:** `package.json`, `server/package.json`, `client/package.json`, `install.bat`, `run.bat`

---

| Command | Directory | Purpose | Verified |
|---|---|---|---|
| `npm run dev` | Root | Starts Fastify (`:5000`) + Vite (`:5173`) concurrently | **VERIFIED** |
| `npm run install:all` / `install.bat` | Root | Installs server & client npm packages | **IMPLEMENTED** |
| `npm run db:migrate` (`npx prisma migrate deploy`) | `server/` | Applies tracked Prisma migrations safely | **VERIFIED** |
| `npm run db:seed` (`node prisma/seed.js`) | `server/` | Seeds 3 demo coastal Gujarat farms (destructive `deleteMany` on seed!) | **IMPLEMENTED** |
| `npm run test:risk` | `server/` | Runs deterministic risk engine tests (14/14) | **VERIFIED** |
| `npm run test:migration` | `server/` | Runs provider/agent/auth/IoT/bug regression tests (9/9) | **VERIFIED** |
| `npm run test:ai` | `server/` | Tests live Ollama connectivity & generation | **VERIFIED** |
| `npm run build` | `client/` | Builds production static bundle in `client/dist/` | **VERIFIED** |
