-- CreateEnum
CREATE TYPE "MagicLinkPurpose" AS ENUM ('SIGN_IN', 'STEP_UP');

-- CreateEnum
CREATE TYPE "BusinessClaimMethod" AS ENUM ('CORPORATE_DOMAIN', 'ORGANISER_CONFIRMED', 'MANUAL_REVIEW', 'EXISTING_OWNER_INVITE');

-- CreateEnum
CREATE TYPE "BusinessClaimState" AS ENUM ('REQUESTED', 'VERIFICATION_PENDING', 'APPROVED', 'REJECTED', 'DISPUTED', 'REVOKED');

-- CreateEnum
CREATE TYPE "PassportPublicationState" AS ENUM ('PRIVATE_DRAFT', 'READY', 'PUBLISHED', 'UNPUBLISHED');

-- CreateEnum
CREATE TYPE "PassportRevisionState" AS ENUM ('DRAFT', 'IN_REVIEW', 'APPROVED', 'SUPERSEDED');

-- CreateEnum
CREATE TYPE "ProductOrServiceType" AS ENUM ('PRODUCT', 'SERVICE');

-- CreateEnum
CREATE TYPE "CommercialIntentStatus" AS ENUM ('DRAFT', 'ACTIVE', 'EXPIRED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "DataSubjectRequestType" AS ENUM ('ACCESS', 'EXPORT', 'CORRECTION', 'RESTRICTION', 'DELETION');

-- CreateEnum
CREATE TYPE "DataSubjectRequestState" AS ENUM ('REQUESTED', 'IDENTITY_VERIFIED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED');

-- CreateEnum
CREATE TYPE "OutboxJobState" AS ENUM ('PENDING', 'RUNNING', 'SUCCEEDED', 'FAILED');

-- CreateTable
CREATE TABLE "MagicLinkToken" (
    "id" UUID NOT NULL,
    "emailNormalized" VARCHAR(320) NOT NULL,
    "tokenHash" CHAR(64) NOT NULL,
    "purpose" "MagicLinkPurpose" NOT NULL DEFAULT 'SIGN_IN',
    "userId" UUID,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),

    CONSTRAINT "MagicLinkToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuthSession" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "tokenHash" CHAR(64) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "lastVerifiedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "AuthSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RateLimitBucket" (
    "id" UUID NOT NULL,
    "action" VARCHAR(80) NOT NULL,
    "subjectHash" CHAR(64) NOT NULL,
    "windowStartedAt" TIMESTAMP(3) NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "blockedUntil" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RateLimitBucket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BusinessClaim" (
    "id" UUID NOT NULL,
    "businessId" UUID NOT NULL,
    "claimantUserId" UUID NOT NULL,
    "claimantEmailDomain" VARCHAR(253) NOT NULL,
    "method" "BusinessClaimMethod" NOT NULL,
    "state" "BusinessClaimState" NOT NULL DEFAULT 'REQUESTED',
    "confirmingOrganisationId" UUID,
    "confirmingMembershipId" UUID,
    "existingOwnerUserId" UUID,
    "privateEvidence" JSONB,
    "reviewerId" UUID,
    "safeReason" VARCHAR(500),
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decidedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BusinessClaim_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BusinessPassport" (
    "id" UUID NOT NULL,
    "businessId" UUID NOT NULL,
    "currentApprovedRevisionId" UUID,
    "draftRevisionId" UUID,
    "publicationState" "PassportPublicationState" NOT NULL DEFAULT 'PRIVATE_DRAFT',
    "completenessScore" INTEGER NOT NULL DEFAULT 0,
    "lastReviewedAt" TIMESTAMP(3),
    "nextReviewAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BusinessPassport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PassportRevision" (
    "id" UUID NOT NULL,
    "passportId" UUID NOT NULL,
    "revisionNumber" INTEGER NOT NULL,
    "state" "PassportRevisionState" NOT NULL DEFAULT 'DRAFT',
    "headline" VARCHAR(200),
    "summary" TEXT,
    "websiteUrl" VARCHAR(500),
    "overviewVisibility" "Visibility" NOT NULL DEFAULT 'PRIVATE',
    "createdById" UUID NOT NULL,
    "approvedById" UUID,
    "approvedAt" TIMESTAMP(3),
    "structuredSnapshot" JSONB,
    "checksum" CHAR(64),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PassportRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Capability" (
    "id" UUID NOT NULL,
    "revisionId" UUID NOT NULL,
    "name" VARCHAR(180) NOT NULL,
    "description" TEXT,
    "categories" TEXT[],
    "industriesServed" TEXT[],
    "capacityStatement" VARCHAR(500),
    "visibility" "Visibility" NOT NULL DEFAULT 'PRIVATE',
    "freshAsOf" TIMESTAMP(3),

    CONSTRAINT "Capability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductOrService" (
    "id" UUID NOT NULL,
    "revisionId" UUID NOT NULL,
    "type" "ProductOrServiceType" NOT NULL,
    "name" VARCHAR(180) NOT NULL,
    "description" TEXT,
    "category" VARCHAR(160),
    "visibility" "Visibility" NOT NULL DEFAULT 'PRIVATE',
    "freshAsOf" TIMESTAMP(3),

    CONSTRAINT "ProductOrService_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Offer" (
    "id" UUID NOT NULL,
    "businessId" UUID NOT NULL,
    "type" VARCHAR(120) NOT NULL,
    "description" TEXT NOT NULL,
    "geography" VARCHAR(200),
    "validFrom" TIMESTAMP(3),
    "validUntil" TIMESTAMP(3),
    "status" "CommercialIntentStatus" NOT NULL DEFAULT 'DRAFT',
    "visibility" "Visibility" NOT NULL DEFAULT 'PRIVATE',
    "approvedById" UUID,
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Offer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PassportRevisionOffer" (
    "revisionId" UUID NOT NULL,
    "offerId" UUID NOT NULL,

    CONSTRAINT "PassportRevisionOffer_pkey" PRIMARY KEY ("revisionId","offerId")
);

-- CreateTable
CREATE TABLE "Requirement" (
    "id" UUID NOT NULL,
    "businessId" UUID NOT NULL,
    "type" VARCHAR(120) NOT NULL,
    "description" TEXT NOT NULL,
    "geography" VARCHAR(200),
    "validFrom" TIMESTAMP(3),
    "validUntil" TIMESTAMP(3),
    "status" "CommercialIntentStatus" NOT NULL DEFAULT 'DRAFT',
    "visibility" "Visibility" NOT NULL DEFAULT 'PRIVATE',
    "approvedById" UUID,
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Requirement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PassportRevisionRequirement" (
    "revisionId" UUID NOT NULL,
    "requirementId" UUID NOT NULL,

    CONSTRAINT "PassportRevisionRequirement_pkey" PRIMARY KEY ("revisionId","requirementId")
);

-- CreateTable
CREATE TABLE "DataSubjectRequest" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "verifiedSessionId" UUID NOT NULL,
    "type" "DataSubjectRequestType" NOT NULL,
    "state" "DataSubjectRequestState" NOT NULL DEFAULT 'IDENTITY_VERIFIED',
    "details" JSONB,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "DataSubjectRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditEvent" (
    "id" UUID NOT NULL,
    "actorUserId" UUID,
    "organisationId" UUID,
    "businessId" UUID,
    "action" VARCHAR(160) NOT NULL,
    "targetType" VARCHAR(120) NOT NULL,
    "targetId" VARCHAR(160) NOT NULL,
    "safeMetadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OutboxJob" (
    "id" UUID NOT NULL,
    "type" VARCHAR(120) NOT NULL,
    "idempotencyKey" VARCHAR(240) NOT NULL,
    "payload" JSONB NOT NULL,
    "state" "OutboxJobState" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "availableAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "OutboxJob_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MagicLinkToken_tokenHash_key" ON "MagicLinkToken"("tokenHash");

-- CreateIndex
CREATE INDEX "MagicLinkToken_emailNormalized_requestedAt_idx" ON "MagicLinkToken"("emailNormalized", "requestedAt");

-- CreateIndex
CREATE INDEX "MagicLinkToken_expiresAt_consumedAt_idx" ON "MagicLinkToken"("expiresAt", "consumedAt");

-- CreateIndex
CREATE UNIQUE INDEX "AuthSession_tokenHash_key" ON "AuthSession"("tokenHash");

-- CreateIndex
CREATE INDEX "AuthSession_userId_revokedAt_expiresAt_idx" ON "AuthSession"("userId", "revokedAt", "expiresAt");

-- CreateIndex
CREATE INDEX "RateLimitBucket_blockedUntil_idx" ON "RateLimitBucket"("blockedUntil");

-- CreateIndex
CREATE UNIQUE INDEX "RateLimitBucket_action_subjectHash_key" ON "RateLimitBucket"("action", "subjectHash");

-- CreateIndex
CREATE INDEX "BusinessClaim_businessId_state_idx" ON "BusinessClaim"("businessId", "state");

-- CreateIndex
CREATE INDEX "BusinessClaim_claimantUserId_state_idx" ON "BusinessClaim"("claimantUserId", "state");

-- CreateIndex
CREATE UNIQUE INDEX "BusinessPassport_businessId_key" ON "BusinessPassport"("businessId");

-- CreateIndex
CREATE UNIQUE INDEX "BusinessPassport_currentApprovedRevisionId_key" ON "BusinessPassport"("currentApprovedRevisionId");

-- CreateIndex
CREATE UNIQUE INDEX "BusinessPassport_draftRevisionId_key" ON "BusinessPassport"("draftRevisionId");

-- CreateIndex
CREATE INDEX "PassportRevision_passportId_state_idx" ON "PassportRevision"("passportId", "state");

-- CreateIndex
CREATE UNIQUE INDEX "PassportRevision_passportId_revisionNumber_key" ON "PassportRevision"("passportId", "revisionNumber");

-- CreateIndex
CREATE INDEX "Capability_revisionId_visibility_idx" ON "Capability"("revisionId", "visibility");

-- CreateIndex
CREATE INDEX "ProductOrService_revisionId_visibility_idx" ON "ProductOrService"("revisionId", "visibility");

-- CreateIndex
CREATE INDEX "Offer_businessId_status_visibility_idx" ON "Offer"("businessId", "status", "visibility");

-- CreateIndex
CREATE INDEX "Requirement_businessId_status_visibility_idx" ON "Requirement"("businessId", "status", "visibility");

-- CreateIndex
CREATE INDEX "DataSubjectRequest_userId_state_idx" ON "DataSubjectRequest"("userId", "state");

-- CreateIndex
CREATE INDEX "AuditEvent_targetType_targetId_createdAt_idx" ON "AuditEvent"("targetType", "targetId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditEvent_organisationId_createdAt_idx" ON "AuditEvent"("organisationId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "OutboxJob_idempotencyKey_key" ON "OutboxJob"("idempotencyKey");

-- CreateIndex
CREATE INDEX "OutboxJob_state_availableAt_idx" ON "OutboxJob"("state", "availableAt");

-- AddForeignKey
ALTER TABLE "MagicLinkToken" ADD CONSTRAINT "MagicLinkToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuthSession" ADD CONSTRAINT "AuthSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessClaim" ADD CONSTRAINT "BusinessClaim_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessClaim" ADD CONSTRAINT "BusinessClaim_claimantUserId_fkey" FOREIGN KEY ("claimantUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessClaim" ADD CONSTRAINT "BusinessClaim_confirmingOrganisationId_fkey" FOREIGN KEY ("confirmingOrganisationId") REFERENCES "Organisation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessClaim" ADD CONSTRAINT "BusinessClaim_confirmingMembershipId_fkey" FOREIGN KEY ("confirmingMembershipId") REFERENCES "OrganisationMembership"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessClaim" ADD CONSTRAINT "BusinessClaim_existingOwnerUserId_fkey" FOREIGN KEY ("existingOwnerUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessClaim" ADD CONSTRAINT "BusinessClaim_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessPassport" ADD CONSTRAINT "BusinessPassport_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessPassport" ADD CONSTRAINT "BusinessPassport_currentApprovedRevisionId_fkey" FOREIGN KEY ("currentApprovedRevisionId") REFERENCES "PassportRevision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessPassport" ADD CONSTRAINT "BusinessPassport_draftRevisionId_fkey" FOREIGN KEY ("draftRevisionId") REFERENCES "PassportRevision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PassportRevision" ADD CONSTRAINT "PassportRevision_passportId_fkey" FOREIGN KEY ("passportId") REFERENCES "BusinessPassport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PassportRevision" ADD CONSTRAINT "PassportRevision_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PassportRevision" ADD CONSTRAINT "PassportRevision_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Capability" ADD CONSTRAINT "Capability_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "PassportRevision"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductOrService" ADD CONSTRAINT "ProductOrService_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "PassportRevision"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Offer" ADD CONSTRAINT "Offer_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Offer" ADD CONSTRAINT "Offer_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PassportRevisionOffer" ADD CONSTRAINT "PassportRevisionOffer_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "PassportRevision"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PassportRevisionOffer" ADD CONSTRAINT "PassportRevisionOffer_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "Offer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Requirement" ADD CONSTRAINT "Requirement_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Requirement" ADD CONSTRAINT "Requirement_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PassportRevisionRequirement" ADD CONSTRAINT "PassportRevisionRequirement_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "PassportRevision"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PassportRevisionRequirement" ADD CONSTRAINT "PassportRevisionRequirement_requirementId_fkey" FOREIGN KEY ("requirementId") REFERENCES "Requirement"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DataSubjectRequest" ADD CONSTRAINT "DataSubjectRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DataSubjectRequest" ADD CONSTRAINT "DataSubjectRequest_verifiedSessionId_fkey" FOREIGN KEY ("verifiedSessionId") REFERENCES "AuthSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "Organisation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE SET NULL ON UPDATE CASCADE;
