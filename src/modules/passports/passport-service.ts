import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import type { AuthenticatedActor } from "@/lib/authorization/permissions";
import {
  requireOrganisationPermission,
  requireRecentVerification,
} from "@/lib/authorization/permissions";
import { getPrisma } from "@/lib/db/client";
import {
  calculateCompleteness,
  passportDraftSchema,
  type PassportDraftInput,
} from "@/modules/passports/passport-schema";
import { createPassportSnapshot } from "@/modules/passports/passport-snapshot";
import { assertPassportRevisionTransition } from "@/modules/passports/passport-state";

const revisionInclude = {
  capabilities: true,
  productsOrServices: true,
  selectedOffers: { include: { offer: true } },
  selectedRequirements: { include: { requirement: true } },
} satisfies Prisma.PassportRevisionInclude;

async function businessAuthorisationContext(
  businessId: string,
  prisma: PrismaClient,
) {
  return prisma.business.findUniqueOrThrow({
    where: { id: businessId },
    select: { id: true, organisationId: true, slug: true },
  });
}

async function cloneRevision(
  transaction: Prisma.TransactionClient,
  passportId: string,
  sourceRevisionId: string,
  actorUserId: string,
) {
  const source = await transaction.passportRevision.findUniqueOrThrow({
    where: { id: sourceRevisionId },
    include: revisionInclude,
  });
  const aggregate = await transaction.passportRevision.aggregate({
    where: { passportId },
    _max: { revisionNumber: true },
  });
  const draft = await transaction.passportRevision.create({
    data: {
      passportId,
      revisionNumber: (aggregate._max.revisionNumber ?? 0) + 1,
      headline: source.headline,
      summary: source.summary,
      websiteUrl: source.websiteUrl,
      overviewVisibility: source.overviewVisibility,
      presentationTheme: source.presentationTheme ?? undefined,
      createdById: actorUserId,
      capabilities: {
        create: source.capabilities.map((capability) => ({
          name: capability.name,
          description: capability.description,
          categories: capability.categories,
          industriesServed: capability.industriesServed,
          capacityStatement: capability.capacityStatement,
          visibility: capability.visibility,
          freshAsOf: capability.freshAsOf,
        })),
      },
      productsOrServices: {
        create: source.productsOrServices.map((item) => ({
          type: item.type,
          name: item.name,
          description: item.description,
          category: item.category,
          visibility: item.visibility,
          freshAsOf: item.freshAsOf,
        })),
      },
      selectedOffers: {
        create: source.selectedOffers
          .filter((selection) => selection.offer.status === "ACTIVE")
          .map((selection) => ({ offerId: selection.offerId })),
      },
      selectedRequirements: {
        create: source.selectedRequirements
          .filter((selection) => selection.requirement.status === "ACTIVE")
          .map((selection) => ({ requirementId: selection.requirementId })),
      },
    },
    include: revisionInclude,
  });
  await transaction.businessPassport.update({
    where: { id: passportId },
    data: { draftRevisionId: draft.id },
  });
  return draft;
}

export async function getOrCreatePassportDraft(
  actor: AuthenticatedActor,
  businessId: string,
  prisma: PrismaClient = getPrisma(),
) {
  const business = await businessAuthorisationContext(businessId, prisma);
  requireOrganisationPermission(
    actor,
    business.organisationId,
    "passport.edit",
  );

  return prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT "id" FROM "Business" WHERE "id" = ${businessId}::uuid FOR UPDATE`;
    let passport = await transaction.businessPassport.findUnique({
      where: { businessId },
      include: { draftRevision: { include: revisionInclude } },
    });
    if (!passport) {
      passport = await transaction.businessPassport.create({
        data: { businessId },
        include: { draftRevision: { include: revisionInclude } },
      });
    }
    if (passport.draftRevision) return passport.draftRevision;
    if (passport.currentApprovedRevisionId) {
      return cloneRevision(
        transaction,
        passport.id,
        passport.currentApprovedRevisionId,
        actor.userId,
      );
    }
    const draft = await transaction.passportRevision.create({
      data: {
        passportId: passport.id,
        revisionNumber: 1,
        createdById: actor.userId,
      },
      include: revisionInclude,
    });
    await transaction.businessPassport.update({
      where: { id: passport.id },
      data: { draftRevisionId: draft.id },
    });
    return draft;
  });
}

export async function savePassportDraft(
  actor: AuthenticatedActor,
  businessId: string,
  unsafeInput: PassportDraftInput,
  prisma: PrismaClient = getPrisma(),
) {
  const input = passportDraftSchema.parse(unsafeInput);
  const business = await businessAuthorisationContext(businessId, prisma);
  requireOrganisationPermission(
    actor,
    business.organisationId,
    "passport.edit",
  );
  const passport = await prisma.businessPassport.findUniqueOrThrow({
    where: { businessId },
    include: { draftRevision: { include: revisionInclude } },
  });
  const draft = passport.draftRevision;
  if (!draft || draft.state !== "DRAFT")
    throw new Error("No editable Commercial Profile draft exists");

  return prisma.$transaction(async (transaction) => {
    const oldDraftOfferIds = draft.selectedOffers
      .filter((entry) => entry.offer.status === "DRAFT")
      .map((entry) => entry.offerId);
    const oldDraftRequirementIds = draft.selectedRequirements
      .filter((entry) => entry.requirement.status === "DRAFT")
      .map((entry) => entry.requirementId);

    await transaction.capability.deleteMany({
      where: { revisionId: draft.id },
    });
    await transaction.productOrService.deleteMany({
      where: { revisionId: draft.id },
    });
    await transaction.passportRevisionOffer.deleteMany({
      where: { revisionId: draft.id },
    });
    await transaction.passportRevisionRequirement.deleteMany({
      where: { revisionId: draft.id },
    });
    if (oldDraftOfferIds.length) {
      await transaction.offer.deleteMany({
        where: { id: { in: oldDraftOfferIds }, status: "DRAFT" },
      });
    }
    if (oldDraftRequirementIds.length) {
      await transaction.requirement.deleteMany({
        where: { id: { in: oldDraftRequirementIds }, status: "DRAFT" },
      });
    }

    const updated = await transaction.passportRevision.update({
      where: { id: draft.id },
      data: {
        ...(input.presentationTheme
          ? {
              presentationTheme:
                input.presentationTheme as Prisma.InputJsonValue,
            }
          : {}),
        headline: input.headline,
        summary: input.summary,
        websiteUrl: input.websiteUrl,
        overviewVisibility: input.overviewVisibility,
        capabilities: {
          create: input.capabilities.map((capability) => ({
            ...capability,
            categories: [...new Set(capability.categories)],
            industriesServed: [...new Set(capability.industriesServed)],
          })),
        },
        productsOrServices: { create: input.productsOrServices },
      },
    });

    for (const offer of input.offers) {
      if (offer.id) {
        const existing = await transaction.offer.findFirstOrThrow({
          where: { id: offer.id, businessId, status: "ACTIVE" },
          select: { id: true },
        });
        await transaction.passportRevisionOffer.create({
          data: { revisionId: draft.id, offerId: existing.id },
        });
      } else {
        await transaction.offer.create({
          data: {
            businessId,
            type: offer.type,
            description: offer.description,
            geography: offer.geography,
            validUntil: offer.validUntil ? new Date(offer.validUntil) : null,
            visibility: offer.visibility,
            revisions: { create: { revisionId: draft.id } },
          },
        });
      }
    }
    for (const requirement of input.requirements) {
      if (requirement.id) {
        const existing = await transaction.requirement.findFirstOrThrow({
          where: { id: requirement.id, businessId, status: "ACTIVE" },
          select: { id: true },
        });
        await transaction.passportRevisionRequirement.create({
          data: { revisionId: draft.id, requirementId: existing.id },
        });
      } else {
        await transaction.requirement.create({
          data: {
            businessId,
            type: requirement.type,
            description: requirement.description,
            geography: requirement.geography,
            validUntil: requirement.validUntil
              ? new Date(requirement.validUntil)
              : null,
            visibility: requirement.visibility,
            revisions: { create: { revisionId: draft.id } },
          },
        });
      }
    }

    await transaction.businessPassport.update({
      where: { id: passport.id },
      data: { completenessScore: calculateCompleteness(input) },
    });
    await transaction.auditEvent.create({
      data: {
        actorUserId: actor.userId,
        organisationId: business.organisationId,
        businessId,
        action: "passport.draft.saved",
        targetType: "PassportRevision",
        targetId: draft.id,
        safeMetadata: {
          capabilityCount: input.capabilities.length,
          productOrServiceCount: input.productsOrServices.length,
          offerCount: input.offers.length,
          requirementCount: input.requirements.length,
        },
      },
    });
    return updated;
  });
}

export async function submitPassportForReview(
  actor: AuthenticatedActor,
  businessId: string,
  prisma: PrismaClient = getPrisma(),
) {
  const business = await businessAuthorisationContext(businessId, prisma);
  requireOrganisationPermission(
    actor,
    business.organisationId,
    "passport.review",
  );
  const passport = await prisma.businessPassport.findUniqueOrThrow({
    where: { businessId },
  });
  if (!passport.draftRevisionId)
    throw new Error("No Commercial Profile draft exists");
  assertPassportRevisionTransition("DRAFT", "IN_REVIEW");
  const changed = await prisma.passportRevision.updateMany({
    where: { id: passport.draftRevisionId, state: "DRAFT" },
    data: { state: "IN_REVIEW" },
  });
  if (changed.count !== 1)
    throw new Error("Commercial Profile draft is not editable");
  return passport.draftRevisionId;
}

export async function returnPassportToDraft(
  actor: AuthenticatedActor,
  businessId: string,
  prisma: PrismaClient = getPrisma(),
) {
  const business = await businessAuthorisationContext(businessId, prisma);
  requireOrganisationPermission(
    actor,
    business.organisationId,
    "passport.review",
  );
  const passport = await prisma.businessPassport.findUniqueOrThrow({
    where: { businessId },
  });
  if (!passport.draftRevisionId)
    throw new Error("No Commercial Profile draft exists");
  assertPassportRevisionTransition("IN_REVIEW", "DRAFT");
  await prisma.passportRevision.update({
    where: { id: passport.draftRevisionId },
    data: { state: "DRAFT" },
  });
}

export async function approvePassportRevision(
  actor: AuthenticatedActor,
  businessId: string,
  prisma: PrismaClient = getPrisma(),
) {
  requireRecentVerification(actor);
  const business = await businessAuthorisationContext(businessId, prisma);
  requireOrganisationPermission(
    actor,
    business.organisationId,
    "passport.publish",
  );

  return prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT "id" FROM "BusinessPassport" WHERE "businessId" = ${businessId}::uuid FOR UPDATE`;
    const passport = await transaction.businessPassport.findUniqueOrThrow({
      where: { businessId },
      include: { draftRevision: { include: revisionInclude } },
    });
    const draft = passport.draftRevision;
    if (!draft || draft.state !== "IN_REVIEW")
      throw new Error("Commercial Profile is not ready for approval");
    assertPassportRevisionTransition("IN_REVIEW", "APPROVED");

    const currentOwner = await transaction.organisationMembership.findFirst({
      where: {
        organisationId: business.organisationId,
        userId: actor.userId,
        state: "ACTIVE",
        roleAssignments: {
          some: { role: { in: ["OWNER", "ADMIN"] }, revokedAt: null },
        },
      },
      select: { id: true },
    });
    if (!currentOwner)
      throw new Error(
        "A current owner or admin must approve the Commercial Profile",
      );

    const snapshotValue = {
      revisionNumber: draft.revisionNumber,
      overview: {
        headline: draft.headline,
        summary: draft.summary,
        websiteUrl: draft.websiteUrl,
        visibility: draft.overviewVisibility,
      },
      presentationTheme: draft.presentationTheme,
      capabilities: draft.capabilities.map((item) => ({
        name: item.name,
        description: item.description,
        categories: item.categories,
        industriesServed: item.industriesServed,
        capacityStatement: item.capacityStatement,
        visibility: item.visibility,
        freshAsOf: item.freshAsOf,
      })),
      productsOrServices: draft.productsOrServices.map((item) => ({
        type: item.type,
        name: item.name,
        description: item.description,
        category: item.category,
        visibility: item.visibility,
        freshAsOf: item.freshAsOf,
      })),
      offers: draft.selectedOffers.map(({ offer }) => offer),
      requirements: draft.selectedRequirements.map(
        ({ requirement }) => requirement,
      ),
    };
    const { snapshot, checksum } = createPassportSnapshot(snapshotValue);
    const now = new Date();

    if (passport.currentApprovedRevisionId) {
      await transaction.passportRevision.update({
        where: { id: passport.currentApprovedRevisionId },
        data: { state: "SUPERSEDED" },
      });
    }
    await transaction.passportRevision.update({
      where: { id: draft.id },
      data: {
        state: "APPROVED",
        approvedById: actor.userId,
        approvedAt: now,
        structuredSnapshot: snapshot as Prisma.InputJsonValue,
        checksum,
      },
    });
    await transaction.offer.updateMany({
      where: {
        id: { in: draft.selectedOffers.map((entry) => entry.offerId) },
        status: "DRAFT",
      },
      data: { status: "ACTIVE", approvedById: actor.userId, approvedAt: now },
    });
    await transaction.requirement.updateMany({
      where: {
        id: {
          in: draft.selectedRequirements.map((entry) => entry.requirementId),
        },
        status: "DRAFT",
      },
      data: { status: "ACTIVE", approvedById: actor.userId, approvedAt: now },
    });
    await transaction.businessPassport.update({
      where: { id: passport.id },
      data: {
        currentApprovedRevisionId: draft.id,
        draftRevisionId: null,
        publicationState: passport.publishedRevisionId
          ? passport.publicationState
          : "READY",
        lastReviewedAt: now,
      },
    });
    await transaction.business.update({
      where: { id: businessId },
      data: { status: "ACTIVE" },
    });
    await transaction.auditEvent.create({
      data: {
        actorUserId: actor.userId,
        organisationId: business.organisationId,
        businessId,
        action: "passport.revision.approved",
        targetType: "PassportRevision",
        targetId: draft.id,
        safeMetadata: { revisionNumber: draft.revisionNumber, checksum },
      },
    });
    await transaction.outboxJob.create({
      data: {
        type: "passport.approved.notify",
        idempotencyKey: `passport-approved:${draft.id}`,
        payload: { businessId, revisionId: draft.id },
      },
    });
    return { revisionId: draft.id, checksum };
  });
}

export async function publishPassport(
  actor: AuthenticatedActor,
  businessId: string,
  prisma: PrismaClient = getPrisma(),
) {
  requireRecentVerification(actor);
  const business = await businessAuthorisationContext(businessId, prisma);
  requireOrganisationPermission(
    actor,
    business.organisationId,
    "passport.publish",
  );
  return prisma.$transaction(async (transaction) => {
    const passport = await transaction.businessPassport.findUniqueOrThrow({
      where: { businessId },
    });
    if (!passport.currentApprovedRevisionId)
      throw new Error(
        "Approve a Commercial Profile revision before publishing",
      );
    const owner = await transaction.organisationMembership.findFirst({
      where: {
        organisationId: business.organisationId,
        userId: actor.userId,
        state: "ACTIVE",
        roleAssignments: {
          some: { role: { in: ["OWNER", "ADMIN"] }, revokedAt: null },
        },
      },
      select: { id: true },
    });
    if (!owner) throw new Error("Only a verified owner or admin can publish");
    await transaction.businessPassport.update({
      where: { id: passport.id },
      data: {
        publishedRevisionId: passport.currentApprovedRevisionId,
        publicationState: "PUBLISHED",
      },
    });
    await transaction.auditEvent.create({
      data: {
        actorUserId: actor.userId,
        organisationId: business.organisationId,
        businessId,
        action: "passport.published",
        targetType: "BusinessPassport",
        targetId: passport.id,
        safeMetadata: { revisionId: passport.currentApprovedRevisionId },
      },
    });
    await transaction.outboxJob.upsert({
      where: {
        idempotencyKey: `passport-published:${passport.currentApprovedRevisionId}`,
      },
      create: {
        type: "passport.search_index.refresh",
        idempotencyKey: `passport-published:${passport.currentApprovedRevisionId}`,
        payload: { businessId, revisionId: passport.currentApprovedRevisionId },
      },
      update: {},
    });
    return business.slug;
  });
}

export async function revisePassport(
  actor: AuthenticatedActor,
  businessId: string,
  sourceRevisionId?: string,
  prisma: PrismaClient = getPrisma(),
) {
  const business = await businessAuthorisationContext(businessId, prisma);
  requireOrganisationPermission(
    actor,
    business.organisationId,
    "passport.edit",
  );
  return prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT "id" FROM "BusinessPassport" WHERE "businessId" = ${businessId}::uuid FOR UPDATE`;
    const passport = await transaction.businessPassport.findUniqueOrThrow({
      where: { businessId },
    });
    if (passport.draftRevisionId)
      throw new Error("A mutable Commercial Profile draft already exists");
    const sourceId = sourceRevisionId ?? passport.currentApprovedRevisionId;
    if (!sourceId)
      throw new Error("No approved Commercial Profile revision is available");
    const source = await transaction.passportRevision.findFirstOrThrow({
      where: {
        id: sourceId,
        passportId: passport.id,
        state: { in: ["APPROVED", "SUPERSEDED"] },
      },
      select: { id: true },
    });
    const draft = await cloneRevision(
      transaction,
      passport.id,
      source.id,
      actor.userId,
    );
    await transaction.auditEvent.create({
      data: {
        actorUserId: actor.userId,
        organisationId: business.organisationId,
        businessId,
        action: sourceRevisionId
          ? "passport.rollback.draft_created"
          : "passport.revision.draft_created",
        targetType: "PassportRevision",
        targetId: draft.id,
        safeMetadata: { sourceRevisionId: source.id },
      },
    });
    return draft;
  });
}

export async function getPassportWorkspace(
  actor: AuthenticatedActor,
  businessId: string,
  prisma: PrismaClient = getPrisma(),
) {
  const business = await businessAuthorisationContext(businessId, prisma);
  requireOrganisationPermission(
    actor,
    business.organisationId,
    "organisation.read",
  );
  return prisma.business.findUniqueOrThrow({
    where: { id: businessId },
    select: {
      id: true,
      displayName: true,
      slug: true,
      organisationId: true,
      passport: {
        select: {
          id: true,
          publicationState: true,
          completenessScore: true,
          draftRevision: { include: revisionInclude },
          currentApprovedRevision: {
            select: { id: true, revisionNumber: true, approvedAt: true },
          },
          revisions: {
            where: { state: { in: ["APPROVED", "SUPERSEDED"] } },
            select: {
              id: true,
              revisionNumber: true,
              state: true,
              approvedAt: true,
            },
            orderBy: { revisionNumber: "desc" },
          },
        },
      },
    },
  });
}
