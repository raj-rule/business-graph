import { randomBytes } from "node:crypto";

import type { PrismaClient } from "@/generated/prisma/client";
import type { AuthenticatedActor } from "@/lib/authorization/permissions";
import {
  requireOrganisationPermission,
  requirePlatformAction,
  requireRecentVerification,
} from "@/lib/authorization/permissions";
import { getPrisma } from "@/lib/db/client";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { emailDomain } from "@/lib/security/secure-token";
import { decideBusinessClaim } from "@/modules/businesses/claim-policy";
import {
  createBusinessSchema,
  type CreateBusinessInput,
} from "@/modules/businesses/business-schema";

function slugify(value: string): string {
  const base = value
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "-")
    .slice(0, 140);
  return `${base || "business"}-${randomBytes(3).toString("hex")}`;
}

async function activateOwner(
  prisma: Parameters<Parameters<PrismaClient["$transaction"]>[0]>[0],
  organisationId: string,
  userId: string,
) {
  const membership = await prisma.organisationMembership.upsert({
    where: { organisationId_userId: { organisationId, userId } },
    create: {
      organisationId,
      userId,
      state: "ACTIVE",
      activatedAt: new Date(),
    },
    update: { state: "ACTIVE", activatedAt: new Date(), revokedAt: null },
  });
  const ownerRole = await prisma.organisationRoleAssignment.findFirst({
    where: {
      membershipId: membership.id,
      role: "OWNER",
      scopeType: "ORGANISATION",
      scopeId: null,
    },
    select: { id: true },
  });
  if (ownerRole) {
    await prisma.organisationRoleAssignment.update({
      where: { id: ownerRole.id },
      data: { revokedAt: null, expiresAt: null },
    });
  } else {
    await prisma.organisationRoleAssignment.create({
      data: { membershipId: membership.id, role: "OWNER" },
    });
  }
}

export async function createBusinessForActor(
  actor: AuthenticatedActor,
  unsafeInput: CreateBusinessInput,
  prisma: PrismaClient = getPrisma(),
) {
  requireRecentVerification(actor);
  await consumeRateLimit(
    "business.create",
    actor.userId,
    { limit: 3, windowMs: 24 * 60 * 60 * 1000, blockMs: 24 * 60 * 60 * 1000 },
    prisma,
  );
  const input = createBusinessSchema.parse(unsafeInput);
  const policy = decideBusinessClaim({
    claimantEmail: actor.email,
    websiteDomain: input.websiteDomain,
    hasExistingOwner: false,
  });

  return prisma.$transaction(async (transaction) => {
    const organisation = await transaction.organisation.create({
      data: { legalName: input.legalName, kind: "COMPANY" },
    });
    const business = await transaction.business.create({
      data: {
        organisationId: organisation.id,
        legalName: input.legalName,
        displayName: input.displayName,
        slug: slugify(input.displayName),
        websiteDomain: input.websiteDomain,
        businessType: input.businessType,
        industry: input.industry,
        city: input.city,
        state: input.state,
      },
    });
    const claim = await transaction.businessClaim.create({
      data: {
        businessId: business.id,
        claimantUserId: actor.userId,
        claimantEmailDomain: emailDomain(actor.email),
        method: policy.method,
        state: policy.state,
        safeReason: policy.reason,
        decidedAt: policy.state === "APPROVED" ? new Date() : null,
      },
    });

    if (claim.state === "APPROVED") {
      await activateOwner(transaction, organisation.id, actor.userId);
    }

    await transaction.auditEvent.create({
      data: {
        actorUserId: actor.userId,
        organisationId: organisation.id,
        businessId: business.id,
        action: "business.created",
        targetType: "Business",
        targetId: business.id,
        safeMetadata: { claimState: claim.state, claimMethod: claim.method },
      },
    });
    return { business, claim };
  });
}

export async function requestBusinessClaim(
  actor: AuthenticatedActor,
  businessId: string,
  prisma: PrismaClient = getPrisma(),
) {
  requireRecentVerification(actor);
  await consumeRateLimit(
    "business.claim.request",
    actor.userId,
    { limit: 5, windowMs: 24 * 60 * 60 * 1000, blockMs: 24 * 60 * 60 * 1000 },
    prisma,
  );

  const business = await prisma.business.findUniqueOrThrow({
    where: { id: businessId },
    select: {
      id: true,
      organisationId: true,
      websiteDomain: true,
      organisation: {
        select: {
          memberships: {
            where: {
              state: "ACTIVE",
              roleAssignments: { some: { role: "OWNER", revokedAt: null } },
            },
            select: { id: true },
          },
        },
      },
    },
  });
  const policy = decideBusinessClaim({
    claimantEmail: actor.email,
    websiteDomain: business.websiteDomain,
    hasExistingOwner: business.organisation.memberships.length > 0,
  });

  return prisma.$transaction(async (transaction) => {
    const claim = await transaction.businessClaim.create({
      data: {
        businessId,
        claimantUserId: actor.userId,
        claimantEmailDomain: emailDomain(actor.email),
        method: policy.method,
        state: policy.state,
        safeReason: policy.reason,
        decidedAt: policy.state === "APPROVED" ? new Date() : null,
      },
    });
    if (claim.state === "APPROVED") {
      await activateOwner(transaction, business.organisationId, actor.userId);
    }
    await transaction.auditEvent.create({
      data: {
        actorUserId: actor.userId,
        organisationId: business.organisationId,
        businessId,
        action: "business.claim.requested",
        targetType: "BusinessClaim",
        targetId: claim.id,
        safeMetadata: { state: claim.state, method: claim.method },
      },
    });
    return claim;
  });
}

export async function approveBusinessClaimAsOwner(
  actor: AuthenticatedActor,
  claimId: string,
  prisma: PrismaClient = getPrisma(),
) {
  requireRecentVerification(actor);
  const claim = await prisma.businessClaim.findUniqueOrThrow({
    where: { id: claimId },
    include: { business: { select: { organisationId: true } } },
  });
  requireOrganisationPermission(
    actor,
    claim.business.organisationId,
    "business.claim.approve",
  );
  if (claim.state !== "VERIFICATION_PENDING") {
    throw new Error("Only pending claims can be approved");
  }

  return prisma.$transaction(async (transaction) => {
    const updated = await transaction.businessClaim.update({
      where: { id: claimId },
      data: {
        state: "APPROVED",
        reviewerId: actor.userId,
        existingOwnerUserId: actor.userId,
        decidedAt: new Date(),
        safeReason: "Approved by an existing organisation owner.",
      },
    });
    await activateOwner(
      transaction,
      claim.business.organisationId,
      claim.claimantUserId,
    );
    await transaction.auditEvent.create({
      data: {
        actorUserId: actor.userId,
        organisationId: claim.business.organisationId,
        businessId: claim.businessId,
        action: "business.claim.approved_by_owner",
        targetType: "BusinessClaim",
        targetId: claim.id,
      },
    });
    return updated;
  });
}

export async function reviewBusinessClaimAsOperator(
  actor: AuthenticatedActor,
  claimId: string,
  decision: "APPROVED" | "REJECTED",
  safeReason: string,
  prisma: PrismaClient = getPrisma(),
) {
  requireRecentVerification(actor);
  requirePlatformAction(actor, "business.claim.review", claimId);
  const claim = await prisma.businessClaim.findUniqueOrThrow({
    where: { id: claimId },
    include: { business: { select: { organisationId: true } } },
  });
  if (claim.state !== "VERIFICATION_PENDING") {
    throw new Error("Only pending claims can be reviewed");
  }

  return prisma.$transaction(async (transaction) => {
    const updated = await transaction.businessClaim.update({
      where: { id: claimId },
      data: {
        state: decision,
        reviewerId: actor.userId,
        decidedAt: new Date(),
        safeReason: safeReason.slice(0, 500),
      },
    });
    if (decision === "APPROVED") {
      await activateOwner(
        transaction,
        claim.business.organisationId,
        claim.claimantUserId,
      );
    }
    await transaction.auditEvent.create({
      data: {
        actorUserId: actor.userId,
        organisationId: claim.business.organisationId,
        businessId: claim.businessId,
        action: `business.claim.${decision.toLowerCase()}_by_operator`,
        targetType: "BusinessClaim",
        targetId: claim.id,
      },
    });
    return updated;
  });
}

export async function listActorBusinesses(
  actor: AuthenticatedActor,
  prisma: PrismaClient = getPrisma(),
) {
  return prisma.business.findMany({
    where: {
      organisation: {
        memberships: {
          some: { userId: actor.userId, state: "ACTIVE" },
        },
      },
      status: { not: "DELETED" },
    },
    select: {
      id: true,
      displayName: true,
      slug: true,
      industry: true,
      city: true,
      status: true,
      passport: {
        select: {
          publicationState: true,
          completenessScore: true,
          draftRevision: { select: { state: true, revisionNumber: true } },
          currentApprovedRevision: { select: { revisionNumber: true } },
        },
      },
    },
    orderBy: { displayName: "asc" },
  });
}

export async function requestBusinessClaimBySlug(
  actor: AuthenticatedActor,
  slug: string,
  prisma: PrismaClient = getPrisma(),
) {
  const business = await prisma.business.findUniqueOrThrow({
    where: { slug },
    select: { id: true },
  });
  return requestBusinessClaim(actor, business.id, prisma);
}
