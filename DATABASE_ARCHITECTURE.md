# DATABASE ARCHITECTURE — SALINITY SHIELD AI

- **Engine:** PostgreSQL 16 + Prisma ORM `5.22.0`
- **Tracked Migrations:** `server/prisma/migrations/20261128000001_open_source_ai_auth_iot/`

## Core Models & Relations
- `User` (`id`, `name`, `email`, `passwordHash`, `role`, `preferredLanguage`) → `1:N` `Farm`, `ChatMessage`
- `Farm` (`id`, `userId`, `farmName`, `district`, `latitude`, `longitude`, `currentCrop`, `soilType`, `irrigationSource`) → `1:N` `SalinityReading`, `RiskAssessment`, `AgentRun`, `Advisory`, `Alert`, `ChatMessage`, `IotDevice`
- `SalinityReading` (`soilEC`, `groundwaterEC`, `tds`, `soilPH`, `moisture`, `waterLevel`, `source`, `deviceId`, `timestamp`) — indexed on `(farmId, timestamp)` and `(farmId, deviceId, timestamp)`
- `RiskAssessment` (`riskLevel`, `riskScore`, `trend`, `trendChangePercent`, `reasoningSummary`) — `1:1` with `SalinityReading`
- `AgentRun` (`agentName`, `status`, `inputSummary`, `outputSummary`)
- `Advisory` (`type`, `language`, `content`)
- `Alert` (`severity`, `title`, `message`, `status`, `resolvedAt`)
- `ChatMessage` (`farmId`, `userId`, `role`, `content`, `language`, `provider`, `model`, `isFallback`)
- `IotDevice` (`deviceId`, `farmId`, `apiKeyHash`, `status`, `batteryLevel`, `signalRssi`, `lastSeenAt`)
