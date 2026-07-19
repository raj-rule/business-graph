-- CreateEnum
CREATE TYPE "OrganisationKind" AS ENUM ('COMPANY', 'ASSOCIATION', 'OTHER');

-- CreateEnum
CREATE TYPE "OrganisationStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'DELETED');

-- CreateEnum
CREATE TYPE "MembershipState" AS ENUM ('INVITED', 'ACTIVE', 'REVOKED');

-- CreateEnum
CREATE TYPE "OrganisationRole" AS ENUM ('OWNER', 'ADMIN', 'PASSPORT_EDITOR', 'OPPORTUNITY_MANAGER', 'EVENT_MANAGER', 'ANALYST', 'VIEWER');

-- CreateEnum
CREATE TYPE "RoleScopeType" AS ENUM ('ORGANISATION', 'EVENT');

-- CreateEnum
CREATE TYPE "BusinessStatus" AS ENUM ('DRAFT', 'ACTIVE', 'SUSPENDED', 'DELETED');

-- CreateEnum
CREATE TYPE "IdentifierVerificationState" AS ENUM ('UNVERIFIED', 'PENDING', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "Visibility" AS ENUM ('PUBLIC', 'RESTRICTED', 'PRIVATE');

-- CreateEnum
CREATE TYPE "PlatformOperatorRole" AS ENUM ('SUPPORT', 'VERIFICATION', 'PRIVACY', 'PLATFORM_ADMIN');

-- CreateEnum
CREATE TYPE "OperatorGrantState" AS ENUM ('ACTIVE', 'SUSPENDED', 'EXPIRED', 'REVOKED');

-- CreateEnum
CREATE TYPE "PlatformApprovalState" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'EXPIRED', 'EXECUTED');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" VARCHAR(320) NOT NULL,
    "name" VARCHAR(160),
    "emailVerifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Organisation" (
    "id" UUID NOT NULL,
    "legalName" VARCHAR(240) NOT NULL,
    "kind" "OrganisationKind" NOT NULL,
    "status" "OrganisationStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Organisation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrganisationMembership" (
    "id" UUID NOT NULL,
    "organisationId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "state" "MembershipState" NOT NULL DEFAULT 'INVITED',
    "invitedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "activatedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrganisationMembership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrganisationRoleAssignment" (
    "id" UUID NOT NULL,
    "membershipId" UUID NOT NULL,
    "role" "OrganisationRole" NOT NULL,
    "scopeType" "RoleScopeType" NOT NULL DEFAULT 'ORGANISATION',
    "scopeId" UUID,
    "assignedById" UUID,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "revokedById" UUID,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "OrganisationRoleAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Business" (
    "id" UUID NOT NULL,
    "organisationId" UUID NOT NULL,
    "legalName" VARCHAR(240) NOT NULL,
    "displayName" VARCHAR(240) NOT NULL,
    "slug" VARCHAR(160) NOT NULL,
    "websiteDomain" VARCHAR(253),
    "businessType" VARCHAR(120),
    "industry" VARCHAR(160),
    "city" VARCHAR(120),
    "state" VARCHAR(120),
    "country" CHAR(2) NOT NULL DEFAULT 'IN',
    "status" "BusinessStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Business_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BusinessIdentifier" (
    "id" UUID NOT NULL,
    "businessId" UUID NOT NULL,
    "type" VARCHAR(80) NOT NULL,
    "normalisationVersion" INTEGER NOT NULL,
    "valueCiphertext" BYTEA NOT NULL,
    "encryptionKeyVersion" INTEGER NOT NULL,
    "lookupFingerprint" BYTEA NOT NULL,
    "verificationState" "IdentifierVerificationState" NOT NULL DEFAULT 'UNVERIFIED',
    "visibility" "Visibility" NOT NULL DEFAULT 'PRIVATE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BusinessIdentifier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlatformOperatorGrant" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "role" "PlatformOperatorRole" NOT NULL,
    "actionScope" JSONB NOT NULL,
    "state" "OperatorGrantState" NOT NULL DEFAULT 'ACTIVE',
    "issuedById" UUID NOT NULL,
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedById" UUID,
    "revokedAt" TIMESTAMP(3),
    "reason" VARCHAR(500) NOT NULL,

    CONSTRAINT "PlatformOperatorGrant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlatformActionApproval" (
    "id" UUID NOT NULL,
    "action" VARCHAR(160) NOT NULL,
    "targetType" VARCHAR(120) NOT NULL,
    "targetId" UUID NOT NULL,
    "safeReason" VARCHAR(500) NOT NULL,
    "requesterId" UUID NOT NULL,
    "requiredApproverRole" "PlatformOperatorRole" NOT NULL,
    "approvalExpiresAt" TIMESTAMP(3) NOT NULL,
    "state" "PlatformApprovalState" NOT NULL DEFAULT 'PENDING',
    "approverId" UUID,
    "decidedAt" TIMESTAMP(3),
    "executedAt" TIMESTAMP(3),
    "executionAuditRef" VARCHAR(200),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlatformActionApproval_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Organisation_status_idx" ON "Organisation"("status");

-- CreateIndex
CREATE INDEX "OrganisationMembership_userId_state_idx" ON "OrganisationMembership"("userId", "state");

-- CreateIndex
CREATE UNIQUE INDEX "OrganisationMembership_organisationId_userId_key" ON "OrganisationMembership"("organisationId", "userId");

-- CreateIndex
CREATE INDEX "OrganisationRoleAssignment_membershipId_revokedAt_expiresAt_idx" ON "OrganisationRoleAssignment"("membershipId", "revokedAt", "expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "OrganisationRoleAssignment_membershipId_role_scopeType_scop_key" ON "OrganisationRoleAssignment"("membershipId", "role", "scopeType", "scopeId");

-- CreateIndex
CREATE UNIQUE INDEX "Business_organisationId_key" ON "Business"("organisationId");

-- CreateIndex
CREATE UNIQUE INDEX "Business_slug_key" ON "Business"("slug");

-- CreateIndex
CREATE INDEX "Business_status_idx" ON "Business"("status");

-- CreateIndex
CREATE INDEX "Business_industry_city_idx" ON "Business"("industry", "city");

-- CreateIndex
CREATE INDEX "BusinessIdentifier_businessId_type_idx" ON "BusinessIdentifier"("businessId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "BusinessIdentifier_type_lookupFingerprint_key" ON "BusinessIdentifier"("type", "lookupFingerprint");

-- CreateIndex
CREATE INDEX "PlatformOperatorGrant_userId_state_expiresAt_idx" ON "PlatformOperatorGrant"("userId", "state", "expiresAt");

-- CreateIndex
CREATE INDEX "PlatformActionApproval_state_approvalExpiresAt_idx" ON "PlatformActionApproval"("state", "approvalExpiresAt");

-- CreateIndex
CREATE INDEX "PlatformActionApproval_targetType_targetId_idx" ON "PlatformActionApproval"("targetType", "targetId");

-- AddForeignKey
ALTER TABLE "OrganisationMembership" ADD CONSTRAINT "OrganisationMembership_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "Organisation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrganisationMembership" ADD CONSTRAINT "OrganisationMembership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrganisationRoleAssignment" ADD CONSTRAINT "OrganisationRoleAssignment_membershipId_fkey" FOREIGN KEY ("membershipId") REFERENCES "OrganisationMembership"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Business" ADD CONSTRAINT "Business_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "Organisation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessIdentifier" ADD CONSTRAINT "BusinessIdentifier_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlatformOperatorGrant" ADD CONSTRAINT "PlatformOperatorGrant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlatformOperatorGrant" ADD CONSTRAINT "PlatformOperatorGrant_issuedById_fkey" FOREIGN KEY ("issuedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlatformOperatorGrant" ADD CONSTRAINT "PlatformOperatorGrant_revokedById_fkey" FOREIGN KEY ("revokedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlatformActionApproval" ADD CONSTRAINT "PlatformActionApproval_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlatformActionApproval" ADD CONSTRAINT "PlatformActionApproval_approverId_fkey" FOREIGN KEY ("approverId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
