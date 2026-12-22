# Outreach Email Template — ICAR-CSSRI Regional Research Station, Bharuch (Gujarat)

**To:** Head / Senior Soil Scientist & Agronomist, ICAR-CSSRI Regional Research Station, Bharuch, Gujarat  
**Subject:** Request for 30–60 Min Expert Review — Coastal Salinity Thresholds in Open-Source Farmer Advisory Prototype (Salinity Shield AI)

Dear Dr. [Name],

I am reaching out to request **30–60 minutes** of your expertise to review **7 agronomic threshold groups** used in **Salinity Shield AI**, a non-commercial, open-source software prototype built to help coastal Gujarat farmers (Bhavnagar, Jamnagar, and Kutch) monitor soil and borewell salinity.

### Why Your Expertise Matters
Coastal Gujarat aquifers and Vertisols/Inceptisols present specific challenges — such as distinguishing pure saline soils from sodic soils before recommending gypsum, accounting for shallow coastal water tables, and applying `BIS IS 11624:2019` and `FAO-29` crop tolerance constants to local cultivars. To prevent AI hallucinations, our software keeps **all agronomic math 100% deterministic** and restricts AI models solely to multilingual explanation (English, Hindi, and Gujarati). However, before we run any 14-day field pilot, every threshold in our database is deliberately marked `PENDING` until reviewed by an ICAR-CSSRI / Gujarat agricultural scientist.

### What the Review Entails (~1 Hour)
We have prepared a concise, single-page **Agronomist Review Packet** (`docs/AGRONOMIST_REVIEW_PACKET.md`) containing **7 rows** covering:
1. `BIS IS 11624:2019` (`C1–C4` irrigation water cutoffs, summer/kharif escalation, shallow water-table & fine-texture modifiers)
2. `ICAR-CSSRI` saline vs. sodic / saline-sodic pH (`8.5`), `ESP` (`15`), and `RSC` (`2.5`) cutoffs & no-gypsum safeguard
3. `FAO-29` Maas-Hoffman crop constants (`EC_t`, slope) for Gujarat crops + `2026–27` GoI MSP reference rates
4. `ECa → ECe` paired lab calibration rules (`n >= 10` pairs within `±24h`) and composite `0–100` risk weights (`45/35/20`)

For each row, you only need to mark **APPROVED**, **REJECTED**, or **MODIFIED** (with your recommended value) and add a brief note. This is strictly a **non-commercial research and farmer-advisory prototype** with no commercial licensing or farmer data monetization.

Would you be available for a brief 30–60 minute online or in-person walkthrough this week, or would you prefer to review the attached packet asynchronously by email?

Thank you very much for your time and service to coastal Gujarat agriculture.

Warm regards,  
[Your Name]  
[Institution / Department]  
[Phone / Email]  
[GitHub Repository URL]
