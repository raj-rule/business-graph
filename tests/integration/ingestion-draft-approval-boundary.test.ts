import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { AuthenticatedActor } from "@/lib/authorization/permissions";
import { getPrisma } from "@/lib/db/client";
import { processNextJob } from "@/lib/jobs/job-runner";
import { getPrivateObjectStorage } from "@/lib/storage/file-storage";
import {
  createDocumentSource,
  decideProposal,
} from "@/modules/ingestion/ingestion-service";
import { findPublicPassportBySlug } from "@/modules/passports/public-passport-service";

const prisma = getPrisma();
const suffix = randomUUID().slice(0, 8);
const email = `owner-${suffix}@ingestion.test`;
const slug = `ingestion-${suffix}`;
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
      legalName: `Ingestion Test ${suffix}`,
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
          legalName: `Ingestion Test ${suffix}`,
          displayName: `Ingestion Test ${suffix}`,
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
  const documents = await prisma.evidenceDocument.findMany({
    where: { businessId },
    select: { storageKey: true },
  });
  for (const document of documents) {
    if (document.storageKey) {
      await getPrivateObjectStorage().delete(document.storageKey);
    }
  }
  await prisma.outboxJob.deleteMany({
    where: { payload: { path: ["businessId"], equals: businessId } },
  });
  await prisma.auditEvent.deleteMany({ where: { businessId } });
  await prisma.evidenceDocument.deleteMany({ where: { businessId } });
  await prisma.businessPassport.deleteMany({ where: { businessId } });
  await prisma.business.delete({ where: { id: businessId } });
  await prisma.organisationRoleAssignment.deleteMany({
    where: { membership: { organisationId } },
  });
  await prisma.organisationMembership.deleteMany({ where: { organisationId } });
  await prisma.organisation.delete({ where: { id: organisationId } });
  await prisma.authSession.deleteMany({ where: { userId } });
  await prisma.user.delete({ where: { id: userId } });
});

describe("ingestion approval boundary", () => {
  it("keeps extraction private until an owner accepts it into a draft", async () => {
    const source = await createDocumentSource(actor, businessId, {
      filename: "sample-company.txt",
      mediaType: "text/plain",
      body: new TextEncoder().encode(
        "Sample Company builds industrial systems. Capabilities: fabrication, prototyping. Products: pump, valve.",
      ),
      evidenceType: "COMPANY_PROFILE",
      isDemonstration: true,
    });

    expect(await processNextJob(prisma)).toBe(true);
    expect(await processNextJob(prisma)).toBe(true);

    const extracted = await prisma.evidenceDocument.findUniqueOrThrow({
      where: { id: source.id },
      include: { provenance: true },
    });
    expect(extracted.extractionState).toBe("READY");
    expect(extracted.documentVisibility).toBe("PRIVATE");
    expect(extracted.provenance.length).toBeGreaterThan(0);
    expect(await findPublicPassportBySlug(slug, prisma)).toBeNull();

    const headline = extracted.provenance.find(
      (proposal) => proposal.targetField === "overview.headline",
    )!;
    await decideProposal(actor, businessId, headline.id, {
      decision: "accept",
    });

    const accepted = await prisma.passportFieldProvenance.findUniqueOrThrow({
      where: { id: headline.id },
      include: { targetRevision: true },
    });
    expect(accepted.approvalState).toBe("ACCEPTED");
    expect(accepted.targetRevision?.state).toBe("DRAFT");
    expect(accepted.targetRevision?.overviewVisibility).toBe("PRIVATE");
    expect(await findPublicPassportBySlug(slug, prisma)).toBeNull();
  });
});
