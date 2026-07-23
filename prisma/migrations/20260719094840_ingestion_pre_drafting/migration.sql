-- CreateEnum
CREATE TYPE "EvidenceSourceKind" AS ENUM ('WEBSITE', 'DOCUMENT');

-- CreateEnum
CREATE TYPE "EvidenceType" AS ENUM ('WEBSITE', 'BROCHURE', 'CATALOGUE', 'COMPANY_PROFILE', 'OTHER');

-- CreateEnum
CREATE TYPE "MalwareScanState" AS ENUM ('PENDING', 'CLEAN', 'REJECTED', 'FAILED', 'NOT_REQUIRED');

-- CreateEnum
CREATE TYPE "ExtractionState" AS ENUM ('PENDING', 'PROCESSING', 'READY', 'FAILED');

-- CreateEnum
CREATE TYPE "EvidenceVerificationState" AS ENUM ('UNVERIFIED', 'SOURCE_SUPPORTED', 'OWNER_APPROVED');

-- CreateEnum
CREATE TYPE "ProvenanceApprovalState" AS ENUM ('PROPOSED', 'ACCEPTED', 'IGNORED', 'CONFLICT');

-- CreateEnum
CREATE TYPE "ProposedFieldOperation" AS ENUM ('ADD', 'REPLACE');

-- AlterEnum
ALTER TYPE "OutboxJobState" ADD VALUE 'DEAD_LETTER';

-- AlterTable
ALTER TABLE "OutboxJob" ADD COLUMN     "failedAt" TIMESTAMP(3),
ADD COLUMN     "lastErrorCode" VARCHAR(120),
ADD COLUMN     "leaseExpiresAt" TIMESTAMP(3),
ADD COLUMN     "lockedAt" TIMESTAMP(3),
ADD COLUMN     "maxAttempts" INTEGER NOT NULL DEFAULT 5,
ADD COLUMN     "schemaVersion" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "traceId" UUID;

UPDATE "OutboxJob" SET "traceId" = gen_random_uuid() WHERE "traceId" IS NULL;
ALTER TABLE "OutboxJob" ALTER COLUMN "traceId" SET NOT NULL;

-- CreateTable
CREATE TABLE "EvidenceDocument" (
    "id" UUID NOT NULL,
    "businessId" UUID NOT NULL,
    "uploadedById" UUID NOT NULL,
    "sourceKind" "EvidenceSourceKind" NOT NULL,
    "sourceUrl" VARCHAR(2048),
    "storageKey" VARCHAR(500),
    "originalFilename" VARCHAR(240),
    "mediaType" VARCHAR(160) NOT NULL,
    "size" INTEGER NOT NULL,
    "sha256" CHAR(64) NOT NULL,
    "evidenceType" "EvidenceType" NOT NULL,
    "isDemonstration" BOOLEAN NOT NULL DEFAULT false,
    "malwareScanState" "MalwareScanState" NOT NULL DEFAULT 'PENDING',
    "extractionState" "ExtractionState" NOT NULL DEFAULT 'PENDING',
    "verificationState" "EvidenceVerificationState" NOT NULL DEFAULT 'UNVERIFIED',
    "metadataVisibility" "Visibility" NOT NULL DEFAULT 'PRIVATE',
    "documentVisibility" "Visibility" NOT NULL DEFAULT 'PRIVATE',
    "extractedText" TEXT,
    "failureCode" VARCHAR(120),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EvidenceDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PassportFieldProvenance" (
    "id" UUID NOT NULL,
    "businessId" UUID NOT NULL,
    "evidenceDocumentId" UUID NOT NULL,
    "targetRevisionId" UUID,
    "targetField" VARCHAR(120) NOT NULL,
    "operation" "ProposedFieldOperation" NOT NULL,
    "proposedValue" JSONB NOT NULL,
    "sourceExcerpt" TEXT NOT NULL,
    "sourceLocation" VARCHAR(240) NOT NULL,
    "extractionConfidence" DOUBLE PRECISION NOT NULL,
    "approvalState" "ProvenanceApprovalState" NOT NULL DEFAULT 'PROPOSED',
    "approvedById" UUID,
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PassportFieldProvenance_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "EvidenceDocument_storageKey_key" ON "EvidenceDocument"("storageKey");

-- CreateIndex
CREATE INDEX "EvidenceDocument_businessId_createdAt_idx" ON "EvidenceDocument"("businessId", "createdAt");

-- CreateIndex
CREATE INDEX "EvidenceDocument_extractionState_updatedAt_idx" ON "EvidenceDocument"("extractionState", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "EvidenceDocument_businessId_sha256_key" ON "EvidenceDocument"("businessId", "sha256");

-- CreateIndex
CREATE INDEX "PassportFieldProvenance_businessId_approvalState_createdAt_idx" ON "PassportFieldProvenance"("businessId", "approvalState", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "PassportFieldProvenance_evidenceDocumentId_targetField_key" ON "PassportFieldProvenance"("evidenceDocumentId", "targetField");

-- CreateIndex
CREATE INDEX "OutboxJob_state_leaseExpiresAt_idx" ON "OutboxJob"("state", "leaseExpiresAt");

-- AddForeignKey
ALTER TABLE "EvidenceDocument" ADD CONSTRAINT "EvidenceDocument_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceDocument" ADD CONSTRAINT "EvidenceDocument_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PassportFieldProvenance" ADD CONSTRAINT "PassportFieldProvenance_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PassportFieldProvenance" ADD CONSTRAINT "PassportFieldProvenance_evidenceDocumentId_fkey" FOREIGN KEY ("evidenceDocumentId") REFERENCES "EvidenceDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PassportFieldProvenance" ADD CONSTRAINT "PassportFieldProvenance_targetRevisionId_fkey" FOREIGN KEY ("targetRevisionId") REFERENCES "PassportRevision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PassportFieldProvenance" ADD CONSTRAINT "PassportFieldProvenance_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
