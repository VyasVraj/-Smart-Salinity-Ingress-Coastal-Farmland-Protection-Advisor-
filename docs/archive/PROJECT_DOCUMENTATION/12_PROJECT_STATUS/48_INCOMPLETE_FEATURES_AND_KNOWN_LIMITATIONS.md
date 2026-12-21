# 48 – INCOMPLETE FEATURES AND KNOWN LIMITATIONS

**Audit Date:** 2026-11-28  

---

1. **Physical IoT Hardware:** ESP32, RS485/Modbus probes, LoRaWAN gateways, and ChirpStack are **NOT VERIFIED** (no physical hardware connected).
2. **Live MQTT Broker:** `mqttAdapter.js` is **IMPLEMENTED**, **NOT VERIFIED** against a live Mosquitto broker (`mqtt` npm package not installed).
3. **Docker Deployment:** `docker-compose.yml` and `Dockerfile`s are **IMPLEMENTED**, **NOT VERIFIED** (`docker` CLI absent on dev host).
4. **Gujarati Live LLM JSON (`qwen2.5:3b`):** `FarmerAlertAgent(gu)` fell back to localized Gujarati fallback (`isFallback: true`); 3B Gujarati/Hindi fluency is limited compared to `qwen2.5:7b`.
5. **Frontend Auth UI:** Backend `/api/auth/*` and RBAC exist, but no `/login` or `/register` React page is implemented (**NOT IMPLEMENTED**).
6. **Major-Version Dependency CVEs:** 5 server (`fastify`, `find-my-way`, `zod`, `nodemon`/`minimatch`) and 4 client (`esbuild`/`vite`, `react-router-dom`) CVEs require breaking major upgrades (**PARTIAL**).
7. **Bundle Code-Splitting:** `client/dist/` JS bundle is `1,039.37 kB` without `React.lazy` route splitting.
8. **Soft Delete & Automated Backups:** `DELETE /api/farms/:id` hard-deletes with cascade; scheduled `pg_dump` cron is documented only.
