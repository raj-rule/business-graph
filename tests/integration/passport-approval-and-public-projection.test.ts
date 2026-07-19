import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { AuthenticatedActor } from "@/lib/authorization/permissions";
import { getPrisma } from "@/lib/db/client";
import {
  approvePassportRevision,
  getOrCreatePassportDraft,
  publishPassport,
  savePassportDraft,
  submitPassportForReview,
} from "@/modules/passports/passport-service";
import { findPublicPassportBySlug } from "@/modules/passports/public-passport-service";

const prisma = getPrisma();
const suffix = randomUUID().slice(0, 8);
const email = `owner-${suffix}@projection-${suffix}.test`;
const slug = `projection-${suffix}`;
let actor: AuthenticatedActor;
let businessId: string;
let organisationId: string;
let userId: string;

beforeAll(async () => {
  const user = await prisma.user.create({
    data: { email, emailVerifiedAt: new Date() },
  });
  userId = user.id;
  const session = await prisma.authSession.create({
    data: {
      userId,
      tokenHash: randomUUID().replaceAll("-", "").padEnd(64, "0"),
      expiresAt: new Date(Date.now() + 60_000),
    },
  });
  const organisation = await prisma.organisation.create({
    data: {
      legalName: `Projection Test ${suffix}`,
      kind: "COMPANY",
      memberships: {
        create: {
          userId,
          state: "ACTIVE",
          activatedAt: new Date(),
          roleAssignments: { create: { role: "OWNER" } },
        },
      },
      business: {
        create: {
          legalName: `Projection Test ${suffix}`,
          displayName: `Projection Test ${suffix}`,
          slug,
        },
      },
    },
    include: { business: true },
  });
  organisationId = organisation.id;
  businessId = organisation.business!.id;
  actor = {
    userId,
    email,
    sessionId: session.id,
    lastVerifiedAt: new Date(),
    organisations: [{ organisationId, roles: ["OWNER"] }],
    platformGrants: [],
  };
});

afterAll(async () => {
  if (!businessId) return;
  await prisma.outboxJob.deleteMany({
    where: { payload: { path: ["businessId"], equals: businessId } },
  });
  await prisma.auditEvent.deleteMany({ where: { businessId } });
  await prisma.businessPassport.deleteMany({ where: { businessId } });
  await prisma.offer.deleteMany({ where: { businessId } });
  await prisma.requirement.deleteMany({ where: { businessId } });
  await prisma.business.delete({ where: { id: businessId } });
  await prisma.organisationRoleAssignment.deleteMany({
    where: { membership: { organisationId } },
  });
  await prisma.organisationMembership.deleteMany({ where: { organisationId } });
  await prisma.organisation.delete({ where: { id: organisationId } });
  await prisma.authSession.deleteMany({ where: { userId } });
  await prisma.user.delete({ where: { id: userId } });
});

describe("Passport approval and public projection", () => {
  it("publishes approved public fields and never returns private fields", async () => {
    await getOrCreatePassportDraft(actor, businessId);
    await savePassportDraft(actor, businessId, {
      headline: "Public headline",
      summary: "Public summary",
      websiteUrl: "https://projection.test",
      overviewVisibility: "PUBLIC",
      capabilities: [
        {
          name: "Public capability",
          description: "Visible",
          categories: [],
          industriesServed: [],
          visibility: "PUBLIC",
        },
        {
          name: "Private capability",
          description: "Secret",
          categories: [],
          industriesServed: [],
          visibility: "PRIVATE",
        },
      ],
      productsOrServices: [],
      offers: [],
      requirements: [],
    });
    await submitPassportForReview(actor, businessId);
    const approval = await approvePassportRevision(actor, businessId);
    expect(approval.checksum).toHaveLength(64);
    await publishPassport(actor, businessId);

    const publicPassport = await findPublicPassportBySlug(slug);
    expect(publicPassport?.overview?.headline).toBe("Public headline");
    expect(publicPassport?.capabilities.map((item) => item.name)).toEqual([
      "Public capability",
    ]);
    expect(JSON.stringify(publicPassport)).not.toContain("Secret");
    expect(JSON.stringify(publicPassport)).not.toContain("Private capability");
  });
});
