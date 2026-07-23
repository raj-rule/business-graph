import type { PrismaClient } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/db/client";

export async function findPublicPassportBySlug(
  slug: string,
  prisma: PrismaClient = getPrisma(),
) {
  const business = await prisma.business.findFirst({
    where: {
      slug,
      status: "ACTIVE",
      passport: {
        publicationState: "PUBLISHED",
        publishedRevisionId: { not: null },
      },
    },
    select: {
      id: true,
      displayName: true,
      businessType: true,
      industry: true,
      city: true,
      state: true,
      country: true,
      updatedAt: true,
      passport: { select: { publishedRevisionId: true, lastReviewedAt: true } },
    },
  });
  const revisionId = business?.passport?.publishedRevisionId;
  if (!business || !revisionId) return null;

  const [
    overview,
    capabilities,
    productsOrServices,
    offerSelections,
    requirementSelections,
  ] = await Promise.all([
    prisma.passportRevision.findFirst({
      where: {
        id: revisionId,
        overviewVisibility: "PUBLIC",
        state: { in: ["APPROVED", "SUPERSEDED"] },
      },
      select: {
        headline: true,
        summary: true,
        websiteUrl: true,
        presentationTheme: true,
      },
    }),
    prisma.capability.findMany({
      where: { revisionId, visibility: "PUBLIC" },
      select: {
        name: true,
        description: true,
        categories: true,
        industriesServed: true,
        capacityStatement: true,
        freshAsOf: true,
      },
      orderBy: { name: "asc" },
    }),
    prisma.productOrService.findMany({
      where: { revisionId, visibility: "PUBLIC" },
      select: {
        type: true,
        name: true,
        description: true,
        category: true,
        freshAsOf: true,
      },
      orderBy: { name: "asc" },
    }),
    prisma.passportRevisionOffer.findMany({
      where: {
        revisionId,
        offer: {
          status: "ACTIVE",
          visibility: "PUBLIC",
          OR: [{ validUntil: null }, { validUntil: { gt: new Date() } }],
        },
      },
      select: {
        offer: {
          select: {
            type: true,
            description: true,
            geography: true,
            validUntil: true,
          },
        },
      },
    }),
    prisma.passportRevisionRequirement.findMany({
      where: {
        revisionId,
        requirement: {
          status: "ACTIVE",
          visibility: "PUBLIC",
          OR: [{ validUntil: null }, { validUntil: { gt: new Date() } }],
        },
      },
      select: {
        requirement: {
          select: {
            type: true,
            description: true,
            geography: true,
            validUntil: true,
          },
        },
      },
    }),
  ]);

  return {
    business: {
      displayName: business.displayName,
      businessType: business.businessType,
      industry: business.industry,
      city: business.city,
      state: business.state,
      country: business.country,
      updatedAt: business.updatedAt,
    },
    overview,
    capabilities,
    productsOrServices,
    offers: offerSelections.map((selection) => selection.offer),
    requirements: requirementSelections.map(
      (selection) => selection.requirement,
    ),
    lastReviewedAt: business.passport?.lastReviewedAt ?? null,
  };
}
