# 14 – COMPLETE DATABASE SCHEMA DICTIONARY

**Audit Date:** 2026-11-28  
**Source:** `server/prisma/schema.prisma`

---

| Model | Primary Key | Fields & Key Constraints | Relations |
|---|---|---|---|
| `User` | `id` (`cuid`) | `name`, `email` (`@unique`), `passwordHash?`, `role` (`"FARMER"`), `preferredLanguage` (`"en"`), `createdAt`, `updatedAt` | `1:N Farm`, `1:N ChatMessage` |
| `Farm` | `id` (`cuid`) | `userId?`, `farmName`, `farmerName`, `district`, `location`, `landArea`, `currentCrop`, `soilType`, `irrigationSource`, `latitude`, `longitude`, `createdAt`, `updatedAt` | `N:1 User`, `1:N SalinityReading/RiskAssessment/AgentRun/Advisory/Alert/ChatMessage/IotDevice` |
| `SalinityReading` | `id` (`cuid`) | `farmId`, `deviceId?`, `timestamp`, `soilEC`, `groundwaterEC`, `tds`, `soilPH`, `moisture`, `waterLevel`, `source` (`"MANUAL"`), `createdAt` | `N:1 Farm`, `1:1 RiskAssessment?`, `1:N AgentRun` |
| `RiskAssessment` | `id` (`cuid`) | `farmId`, `readingId` (`@unique`), `riskLevel`, `riskScore`, `trend`, `trendChangePercent`, `severity`, `reasoningSummary`, `createdAt` | `N:1 Farm`, `1:1 SalinityReading`, `1:N Advisory` |
| `AgentRun` | `id` (`cuid`) | `farmId`, `readingId`, `agentName`, `triggerReason`, `status`, `inputSummary`, `outputSummary?`, `createdAt` | `N:1 Farm`, `N:1 SalinityReading` |
| `Advisory` | `id` (`cuid`) | `farmId`, `riskAssessmentId?`, `type`, `language` (`"en"`), `content`, `createdAt` | `N:1 Farm`, `N:1 RiskAssessment?` |
| `Alert` | `id` (`cuid`) | `farmId`, `severity`, `title`, `message`, `status` (`"ACTIVE"`), `createdAt`, `resolvedAt?` | `N:1 Farm` |
| `ChatMessage` | `id` (`cuid`) | `farmId`, `userId?`, `role`, `content`, `language` (`"en"`), `provider?`, `model?`, `isFallback` (`false`), `createdAt` | `N:1 Farm`, `N:1 User?` |
| `IotDevice` | `id` (`cuid`) | `deviceId` (`@unique`), `farmId`, `name`, `sensorType`, `calibrationMeta?`, `apiKeyHash`, `status` (`"ACTIVE"`), `batteryLevel?`, `signalRssi?`, `lastSeenAt?` | `N:1 Farm` |
