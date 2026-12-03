BEGIN;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "Recommendation"
    WHERE "datasetId" IS NULL
  ) THEN
    RAISE EXCEPTION
      'Cannot add required Recommendation.analysisId: a recommendation has no dataset to map to an Analysis.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM "Recommendation" r
    JOIN "Dataset" d ON d."id" = r."datasetId"
    WHERE d."organizationId" <> r."organizationId"
  ) THEN
    RAISE EXCEPTION
      'Cannot add Recommendation.analysisId: a recommendation dataset belongs to a different organization.';
  END IF;
END
$$;

CREATE TYPE "AccountStatus" AS ENUM ('ACTIVE', 'SUSPENDED');
CREATE TYPE "MembershipStatus" AS ENUM ('ACTIVE', 'SUSPENDED');
CREATE TYPE "InvitationStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REVOKED');
CREATE TYPE "AnalysisStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'NEEDS_REVIEW');
CREATE TYPE "ReportStatus" AS ENUM ('PENDING', 'COMPLETED', 'FAILED');

ALTER TABLE "User"
  ADD COLUMN "status" "AccountStatus" NOT NULL DEFAULT 'ACTIVE';

ALTER TABLE "Organization"
  ADD COLUMN "ownerUserId" TEXT,
  ADD COLUMN "status" "AccountStatus" NOT NULL DEFAULT 'ACTIVE';

WITH unique_client_owners AS (
  SELECT m."organizationId", MIN(m."userId") AS "userId"
  FROM "Membership" m
  JOIN (
    SELECT "userId"
    FROM "Membership"
    WHERE "role"::text = 'CLIENT'
    GROUP BY "userId"
    HAVING COUNT(*) = 1
  ) unique_users ON unique_users."userId" = m."userId"
  WHERE m."role"::text = 'CLIENT'
  GROUP BY m."organizationId"
  HAVING COUNT(*) = 1
)
UPDATE "Organization" o
SET "ownerUserId" = owners."userId"
FROM unique_client_owners owners
WHERE o."id" = owners."organizationId";

CREATE UNIQUE INDEX "Organization_ownerUserId_key"
  ON "Organization"("ownerUserId");

ALTER TABLE "Organization"
  ADD CONSTRAINT "Organization_ownerUserId_fkey"
  FOREIGN KEY ("ownerUserId") REFERENCES "User"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Membership"
  ADD COLUMN "status" "MembershipStatus" NOT NULL DEFAULT 'ACTIVE';

ALTER TABLE "Invitation"
  ADD COLUMN "status" "InvitationStatus" NOT NULL DEFAULT 'PENDING';

ALTER TABLE "DatasetColumn"
  ADD COLUMN "dataType" TEXT,
  ADD COLUMN "nullable" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "Analysis" (
  "id" TEXT NOT NULL,
  "datasetId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "analysisType" TEXT NOT NULL,
  "status" "AnalysisStatus" NOT NULL DEFAULT 'PENDING',
  "completedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Analysis_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "AnalyticsResult"
  ADD COLUMN "analysisId" TEXT;

ALTER TABLE "Anomaly"
  ADD COLUMN "analysisId" TEXT;

ALTER TABLE "AuditLog"
  ADD COLUMN "analysisId" TEXT;

ALTER TABLE "Forecast"
  ADD COLUMN "analysisId" TEXT;

ALTER TABLE "Recommendation"
  ADD COLUMN "analysisId" TEXT;

ALTER TABLE "Report"
  ADD COLUMN "analysisId" TEXT,
  ADD COLUMN "status" "ReportStatus" NOT NULL DEFAULT 'COMPLETED';

WITH affected_datasets AS (
  SELECT "datasetId" FROM "AnalyticsResult"
  UNION
  SELECT "datasetId" FROM "Anomaly"
  UNION
  SELECT "datasetId" FROM "Forecast"
  UNION
  SELECT "datasetId" FROM "Recommendation"
  UNION
  SELECT "datasetId" FROM "Report"
)
INSERT INTO "Analysis" (
  "id",
  "datasetId",
  "userId",
  "name",
  "analysisType",
  "status",
  "completedAt",
  "createdAt",
  "updatedAt"
)
SELECT
  'migration-legacy-' || d."id",
  d."id",
  d."uploadedById",
  'Migrated legacy analysis',
  COALESCE((
    SELECT ar."analysisType"
    FROM "AnalyticsResult" ar
    WHERE ar."datasetId" = d."id"
    ORDER BY ar."createdAt", ar."id"
    LIMIT 1
  ), 'LEGACY'),
  'COMPLETED',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "Dataset" d
JOIN affected_datasets affected ON affected."datasetId" = d."id";

UPDATE "AnalyticsResult" child
SET "analysisId" = a."id"
FROM "Analysis" a
WHERE a."datasetId" = child."datasetId";

UPDATE "Anomaly" child
SET "analysisId" = a."id"
FROM "Analysis" a
WHERE a."datasetId" = child."datasetId";

UPDATE "Forecast" child
SET "analysisId" = a."id"
FROM "Analysis" a
WHERE a."datasetId" = child."datasetId";

UPDATE "Recommendation" child
SET "analysisId" = a."id"
FROM "Analysis" a
WHERE a."datasetId" = child."datasetId";

UPDATE "Report" child
SET "analysisId" = a."id"
FROM "Analysis" a
WHERE a."datasetId" = child."datasetId";

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "AnalyticsResult" WHERE "analysisId" IS NULL)
    OR EXISTS (SELECT 1 FROM "Anomaly" WHERE "analysisId" IS NULL)
    OR EXISTS (SELECT 1 FROM "Forecast" WHERE "analysisId" IS NULL)
    OR EXISTS (SELECT 1 FROM "Recommendation" WHERE "analysisId" IS NULL)
    OR EXISTS (SELECT 1 FROM "Report" WHERE "analysisId" IS NULL)
  THEN
    RAISE EXCEPTION
      'Cannot complete Analysis backfill: one or more existing result rows could not be mapped to a dataset Analysis.';
  END IF;
END
$$;

ALTER TABLE "AnalyticsResult"
  ALTER COLUMN "analysisId" SET NOT NULL;
ALTER TABLE "Anomaly"
  ALTER COLUMN "analysisId" SET NOT NULL;
ALTER TABLE "Forecast"
  ALTER COLUMN "analysisId" SET NOT NULL;
ALTER TABLE "Recommendation"
  ALTER COLUMN "analysisId" SET NOT NULL;
ALTER TABLE "Report"
  ALTER COLUMN "analysisId" SET NOT NULL;

CREATE INDEX "Analysis_datasetId_createdAt_idx"
  ON "Analysis"("datasetId", "createdAt");
CREATE INDEX "Analysis_userId_idx"
  ON "Analysis"("userId");
CREATE INDEX "AnalyticsResult_analysisId_analysisType_idx"
  ON "AnalyticsResult"("analysisId", "analysisType");
CREATE INDEX "Anomaly_analysisId_detectedAt_idx"
  ON "Anomaly"("analysisId", "detectedAt");
CREATE INDEX "AuditLog_analysisId_createdAt_idx"
  ON "AuditLog"("analysisId", "createdAt");
CREATE INDEX "Forecast_analysisId_metric_forecastDate_idx"
  ON "Forecast"("analysisId", "metric", "forecastDate");
CREATE INDEX "Recommendation_analysisId_status_idx"
  ON "Recommendation"("analysisId", "status");
CREATE INDEX "Report_analysisId_createdAt_idx"
  ON "Report"("analysisId", "createdAt");

ALTER TABLE "Analysis"
  ADD CONSTRAINT "Analysis_datasetId_fkey"
  FOREIGN KEY ("datasetId") REFERENCES "Dataset"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Analysis"
  ADD CONSTRAINT "Analysis_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AnalyticsResult"
  ADD CONSTRAINT "AnalyticsResult_analysisId_fkey"
  FOREIGN KEY ("analysisId") REFERENCES "Analysis"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Anomaly"
  ADD CONSTRAINT "Anomaly_analysisId_fkey"
  FOREIGN KEY ("analysisId") REFERENCES "Analysis"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Forecast"
  ADD CONSTRAINT "Forecast_analysisId_fkey"
  FOREIGN KEY ("analysisId") REFERENCES "Analysis"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Recommendation"
  ADD CONSTRAINT "Recommendation_analysisId_fkey"
  FOREIGN KEY ("analysisId") REFERENCES "Analysis"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Report"
  ADD CONSTRAINT "Report_analysisId_fkey"
  FOREIGN KEY ("analysisId") REFERENCES "Analysis"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AuditLog"
  ADD CONSTRAINT "AuditLog_analysisId_fkey"
  FOREIGN KEY ("analysisId") REFERENCES "Analysis"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

COMMIT;
