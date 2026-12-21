# 35 – DEPENDENCY INVENTORY REPORT

**Audit Date:** 2026-11-28  
**Sources:** `package.json`, `server/package.json`, `client/package.json`

---

## Root (`package.json`)
- `concurrently` (`^10.0.5`, dev): Runs server and client together (`npm run dev`).

## Server (`server/package.json`)
- **Runtime:** `@fastify/cors` (`^9.0.1`), `@prisma/client` (`^5.22.0`), `dotenv` (`^16.4.5`), `fastify` (`^4.28.1`), `socket.io` (`^4.7.5`), `zod` (`^3.23.8`).
- **Dev:** `nodemon` (`^3.1.9`), `prisma` (`^5.22.0`).
- *Note:* `mqtt` is imported dynamically in `mqttAdapter.js` only if installed & `MQTT_ENABLED=true`.

## Client (`client/package.json`)
- **Runtime:** `@tanstack/react-query` (`^5.56.2`), `@vis.gl/react-google-maps` (`^1.9.0`), `leaflet` (`^1.9.4`), `lucide-react` (`^0.441.0`), `react` (`^18.3.1`), `react-dom` (`^18.3.1`), `react-router-dom` (`^6.26.2`), `recharts` (`^2.12.7`), `socket.io-client` (`^4.7.5`).
- **Dev:** `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `autoprefixer`, `postcss`, `tailwindcss`, `vite`.
