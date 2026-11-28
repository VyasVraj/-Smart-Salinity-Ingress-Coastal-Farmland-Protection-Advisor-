# 15 – DATABASE RELATIONSHIPS AND ER DIAGRAM

**Audit Date:** 2026-11-28  
**Source:** `server/prisma/schema.prisma`

---

```mermaid
erDiagram
  User ||--o{ Farm : owns
  User ||--o{ ChatMessage : sends
  Farm ||--o{ SalinityReading : records
  Farm ||--o{ RiskAssessment : has
  Farm ||--o{ AgentRun : executes
  Farm ||--o{ Advisory : receives
  Farm ||--o{ Alert : triggers
  Farm ||--o{ ChatMessage : scopes
  Farm ||--o{ IotDevice : hosts
  SalinityReading ||--o| RiskAssessment : evaluates
  SalinityReading ||--o{ AgentRun : triggers
  RiskAssessment ||--o{ Advisory : informs
```

All 9 models and foreign keys are verified in `server/prisma/schema.prisma` and active in PostgreSQL (**VERIFIED**).
