# 50 – FUTURE DEVELOPMENT ROADMAP

**Audit Date:** 2026-11-28  

---

1. **Immediate (Pre-Production):**
   - Verify `docker compose up -d --build` on a Docker host with `REQUIRE_AUTH=true`, HTTPS TLS termination, and Mosquitto `password.txt`.
   - Upgrade to `OLLAMA_MODEL=qwen2.5:7b` on an 8 GB+ VRAM GPU server for higher Gujarati/Hindi fluency.
   - Build `/login` and `/register` frontend pages and farm Delete button in `FarmsList.jsx`.
   - Plan major-version upgrades (`fastify` 5, `zod` 4, `vite` 6+, `react-router-dom` 7) to clear remaining `npm audit` CVEs.
2. **Gujarat Pilot Phase:**
   - Procure and calibrate ESP32 + RS485 Soil/GW EC probes + LoRaWAN gateway + ChirpStack.
   - Install `mqtt` npm package and run end-to-end field telemetry tests in Bhavnagar, Jamnagar, and Kutch.
   - Validate crop/reclamation advisories with local Gujarat agricultural university agronomists.
3. **Scale & Operations:**
   - Implement `React.lazy` code-splitting, automated `pg_dump` backups, Prometheus/Grafana metrics, and soft-delete archival.
