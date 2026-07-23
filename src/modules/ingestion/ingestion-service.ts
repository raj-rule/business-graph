import { createHash, randomUUID } from "node:crypto";

import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import type { AuthenticatedActor } from "@/lib/authorization/permissions";
import { requireOrganisationPermission } from "@/lib/authorization/permissions";
import { getPrisma } from "@/lib/db/client";
import { productionDocumentIngestionAllowed } from "@/lib/env/server";
import {
  extractText,
  fakeStructuredExtraction,
} from "@/lib/extraction/fake-extraction";
import { FakeMalwareScanner } from "@/lib/ingestion/malware-scanner";
import {
  fetchPublicWebsite,
  validateWebsiteUrl,
} from "@/lib/ingestion/website-fetcher";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { getPrivateObjectStorage } from "@/lib/storage/file-storage";
import { getOrCreatePassportDraft } from "@/modules/passports/passport-service";
import {
  evidenceTypeSchema,
  proposalDecisionSchema,
  websiteSourceSchema,
} from "@/modules/ingestion/ingestion-schema";

const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;
const MAX_ORGANISATION_DOCUMENTS = 50;
const MAX_ORGANISATION_BYTES = 100 * 1024 * 1024;
const uploadPolicy = { limit: 20, windowMs: 60 * 60_000, blockMs: 15 * 60_000 };
const websitePolicy = {
  limit: 30,
  windowMs: 60 * 60_000,
  blockMs: 15 * 60_000,
};
const acceptedMediaTypes = new Set([
  "text/plain",
  "text/markdown",
  "text/html",
  "application/pdf",
]);

export class IngestionInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IngestionInputError";
  }
}

async function authoriseBusiness(
  actor: AuthenticatedActor,
  businessId: string,
  prisma: PrismaClient,
) {
  const business = await prisma.business.findUniqueOrThrow({
    where: { id: businessId },
    select: { id: true, organisationId: true },
  });
  requireOrganisationPermission(
    actor,
    business.organisationId,
    "passport.edit",
  );
  return business;
}

function sha256(body: Uint8Array | string): string {
  return createHash("sha256").update(body).digest("hex");
}

function validateDocument(body: Uint8Array, mediaType: string): void {
  if (!body.byteLength || body.byteLength > MAX_DOCUMENT_BYTES) {
    throw new IngestionInputError("Documents must be between 1 byte and 5 MB");
  }
  if (!acceptedMediaTypes.has(mediaType)) {
    throw new IngestionInputError(
      "Use a PDF, plain text, Markdown, or HTML document",
    );
  }
  if (mediaType === "application/pdf") {
    const signature = new TextDecoder().decode(body.slice(0, 5));
    if (signature !== "%PDF-")
      throw new IngestionInputError("The PDF signature is invalid");
  } else if (body.slice(0, 4096).includes(0)) {
    throw new IngestionInputError("The text document contains binary data");
  }
}

export async function createDocumentSource(
  actor: AuthenticatedActor,
  businessId: string,
  input: {
    filename: string;
    mediaType: string;
    body: Uint8Array;
    evidenceType: string;
    isDemonstration: boolean;
  },
  prisma: PrismaClient = getPrisma(),
) {
  const business = await authoriseBusiness(actor, businessId, prisma);
  const evidenceType = evidenceTypeSchema.parse(input.evidenceType);
  validateDocument(input.body, input.mediaType);
  if (!productionDocumentIngestionAllowed() && !input.isDemonstration) {
    throw new IngestionInputError(
      "Private production documents are disabled until the processing gate is approved",
    );
  }
  await consumeRateLimit(
    "evidence.upload",
    business.organisationId,
    uploadPolicy,
    prisma,
  );
  await getOrCreatePassportDraft(actor, businessId, prisma);
  const checksum = sha256(input.body);
  const storageKey = `evidence/${businessId}/${randomUUID()}`;
  const storage = getPrivateObjectStorage();
  await storage.put({
    key: storageKey,
    contentType: input.mediaType,
    body: input.body,
    checksum,
  });
  try {
    return await prisma.$transaction(async (transaction) => {
      await transaction.$queryRaw`SELECT "id" FROM "Organisation" WHERE "id" = ${business.organisationId}::uuid FOR UPDATE`;
      const quota = await transaction.evidenceDocument.aggregate({
        where: { business: { organisationId: business.organisationId } },
        _count: true,
        _sum: { size: true },
      });
      if (
        quota._count >= MAX_ORGANISATION_DOCUMENTS ||
        (quota._sum.size ?? 0) + input.body.byteLength > MAX_ORGANISATION_BYTES
      ) {
        throw new IngestionInputError(
          "The organisation evidence quota has been reached",
        );
      }
      const source = await transaction.evidenceDocument.create({
        data: {
          businessId,
          uploadedById: actor.userId,
          sourceKind: "DOCUMENT",
          storageKey,
          originalFilename: input.filename.slice(0, 240),
          mediaType: input.mediaType,
          size: input.body.byteLength,
          sha256: checksum,
          evidenceType,
          isDemonstration: input.isDemonstration,
        },
      });
      await transaction.outboxJob.create({
        data: {
          type: "evidence.scan",
          idempotencyKey: `evidence-scan:${source.id}`,
          payload: { evidenceDocumentId: source.id, businessId },
        },
      });
      return source;
    });
  } catch (error) {
    await storage.delete(storageKey);
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new IngestionInputError(
        "This evidence source has already been uploaded",
      );
    }
    throw error;
  }
}

export async function createWebsiteSource(
  actor: AuthenticatedActor,
  businessId: string,
  unsafeInput: unknown,
  prisma: PrismaClient = getPrisma(),
) {
  const input = websiteSourceSchema.parse(unsafeInput);
  const business = await authoriseBusiness(actor, businessId, prisma);
  await consumeRateLimit(
    "evidence.website",
    business.organisationId,
    websitePolicy,
    prisma,
  );
  const url = await validateWebsiteUrl(input.url);
  await getOrCreatePassportDraft(actor, businessId, prisma);
  const canonicalUrl = url.toString();
  const checksum = sha256(canonicalUrl);
  try {
    return await prisma.$transaction(async (transaction) => {
      const source = await transaction.evidenceDocument.create({
        data: {
          businessId,
          uploadedById: actor.userId,
          sourceKind: "WEBSITE",
          sourceUrl: canonicalUrl,
          mediaType: "text/html",
          size: 0,
          sha256: checksum,
          evidenceType: "WEBSITE",
          malwareScanState: "NOT_REQUIRED",
        },
      });
      await transaction.outboxJob.create({
        data: {
          type: "evidence.extract",
          idempotencyKey: `evidence-extract:${source.id}`,
          payload: { evidenceDocumentId: source.id, businessId },
        },
      });
      return source;
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new IngestionInputError(
        "This website is already an evidence source",
      );
    }
    throw error;
  }
}

export async function getIngestionWorkspace(
  actor: AuthenticatedActor,
  businessId: string,
  prisma: PrismaClient = getPrisma(),
) {
  await authoriseBusiness(actor, businessId, prisma);
  return prisma.evidenceDocument.findMany({
    where: { businessId },
    orderBy: { createdAt: "desc" },
    include: {
      provenance: { orderBy: { createdAt: "asc" } },
    },
  });
}

export async function decideProposal(
  actor: AuthenticatedActor,
  businessId: string,
  proposalId: string,
  unsafeInput: unknown,
  prisma: PrismaClient = getPrisma(),
) {
  const input = proposalDecisionSchema.parse(unsafeInput);
  await authoriseBusiness(actor, businessId, prisma);
  if (input.decision === "ignore") {
    const ignored = await prisma.passportFieldProvenance.updateMany({
      where: {
        id: proposalId,
        businessId,
        approvalState: { in: ["PROPOSED", "CONFLICT"] },
      },
      data: {
        approvalState: "IGNORED",
        approvedById: actor.userId,
        approvedAt: new Date(),
      },
    });
    if (ignored.count !== 1) {
      throw new IngestionInputError("The proposal is no longer reviewable");
    }
    return ignored;
  }
  const draft = await getOrCreatePassportDraft(actor, businessId, prisma);
  if (draft.state !== "DRAFT")
    throw new IngestionInputError(
      "Return the Commercial Profile to draft before accepting proposals",
    );
  return prisma.$transaction(async (transaction) => {
    const proposal = await transaction.passportFieldProvenance.findFirstOrThrow(
      {
        where: {
          id: proposalId,
          businessId,
          approvalState: { in: ["PROPOSED", "CONFLICT"] },
        },
      },
    );
    if (proposal.targetField === "overview.headline") {
      await transaction.passportRevision.update({
        where: { id: draft.id },
        data: { headline: String(proposal.proposedValue) },
      });
    } else if (proposal.targetField === "overview.summary") {
      await transaction.passportRevision.update({
        where: { id: draft.id },
        data: { summary: String(proposal.proposedValue) },
      });
    } else if (proposal.targetField === "capabilities") {
      const entries = proposal.proposedValue;
      if (!Array.isArray(entries))
        throw new IngestionInputError("The capability proposal is invalid");
      await transaction.capability.createMany({
        data: entries
          .map((entry) => ({
            revisionId: draft.id,
            name: String((entry as { name?: unknown }).name ?? "").slice(
              0,
              180,
            ),
            categories: [],
            industriesServed: [],
            visibility: "PRIVATE" as const,
          }))
          .filter((entry) => entry.name),
      });
    } else if (proposal.targetField === "productsOrServices") {
      const entries = proposal.proposedValue;
      if (!Array.isArray(entries))
        throw new IngestionInputError("The product proposal is invalid");
      await transaction.productOrService.createMany({
        data: entries
          .map((entry) => ({
            revisionId: draft.id,
            name: String((entry as { name?: unknown }).name ?? "").slice(
              0,
              180,
            ),
            type:
              (entry as { type?: unknown }).type === "SERVICE"
                ? ("SERVICE" as const)
                : ("PRODUCT" as const),
            visibility: "PRIVATE" as const,
          }))
          .filter((entry) => entry.name),
      });
    } else {
      throw new IngestionInputError("The proposed field is not supported");
    }
    await transaction.passportFieldProvenance.update({
      where: { id: proposal.id },
      data: {
        approvalState: "ACCEPTED",
        approvedById: actor.userId,
        approvedAt: new Date(),
        targetRevisionId: draft.id,
      },
    });
    await transaction.auditEvent.create({
      data: {
        actorUserId: actor.userId,
        businessId,
        action: "passport.extraction.accepted",
        targetType: "PassportFieldProvenance",
        targetId: proposal.id,
        safeMetadata: {
          targetField: proposal.targetField,
          sourceId: proposal.evidenceDocumentId,
        },
      },
    });
    return proposal;
  });
}

function safeFailureCode(error: unknown): string {
  const message = error instanceof Error ? error.message : "EXTRACTION_FAILED";
  return /^[A-Z0-9_]+$/.test(message)
    ? message.slice(0, 120)
    : "EXTRACTION_FAILED";
}

export async function scanEvidenceDocument(
  evidenceDocumentId: string,
  prisma: PrismaClient = getPrisma(),
): Promise<void> {
  const source = await prisma.evidenceDocument.findUniqueOrThrow({
    where: { id: evidenceDocumentId },
  });
  try {
    if (source.sourceKind !== "DOCUMENT" || !source.storageKey)
      throw new Error("INVALID_SCAN_SOURCE");
    const body = await getPrivateObjectStorage().get(source.storageKey);
    if (!body) throw new Error("STORED_DOCUMENT_MISSING");
    const result = await new FakeMalwareScanner().scan(body);
    if (result.state === "REJECTED") {
      await prisma.evidenceDocument.update({
        where: { id: source.id },
        data: {
          malwareScanState: "REJECTED",
          extractionState: "FAILED",
          failureCode: result.code,
        },
      });
      return;
    }
    await prisma.$transaction(async (transaction) => {
      await transaction.evidenceDocument.update({
        where: { id: source.id },
        data: { malwareScanState: "CLEAN", failureCode: null },
      });
      await transaction.outboxJob.upsert({
        where: { idempotencyKey: `evidence-extract:${source.id}` },
        create: {
          type: "evidence.extract",
          idempotencyKey: `evidence-extract:${source.id}`,
          payload: {
            evidenceDocumentId: source.id,
            businessId: source.businessId,
          },
        },
        update: {},
      });
    });
  } catch (error) {
    await prisma.evidenceDocument.update({
      where: { id: source.id },
      data: {
        malwareScanState: "FAILED",
        extractionState: "FAILED",
        failureCode: safeFailureCode(error),
      },
    });
    throw error;
  }
}

export async function extractEvidenceDocument(
  evidenceDocumentId: string,
  prisma: PrismaClient = getPrisma(),
): Promise<void> {
  const source = await prisma.evidenceDocument.update({
    where: { id: evidenceDocumentId },
    data: { extractionState: "PROCESSING", failureCode: null },
  });
  try {
    let body: Uint8Array;
    let mediaType = source.mediaType;
    let sourceUrl = source.sourceUrl;
    if (source.sourceKind === "WEBSITE") {
      if (!sourceUrl) throw new Error("WEBSITE_URL_MISSING");
      const website = await fetchPublicWebsite(sourceUrl);
      body = website.body;
      mediaType = website.contentType;
      sourceUrl = website.finalUrl;
    } else {
      if (source.malwareScanState !== "CLEAN" || !source.storageKey)
        throw new Error("DOCUMENT_NOT_CLEAN");
      const stored = await getPrivateObjectStorage().get(source.storageKey);
      if (!stored) throw new Error("STORED_DOCUMENT_MISSING");
      body = stored;
    }
    const text = extractText(body, mediaType);
    const result = fakeStructuredExtraction(text);
    await prisma.$transaction(async (transaction) => {
      for (const proposal of result.proposals) {
        const conflicting = await transaction.passportFieldProvenance.findFirst(
          {
            where: {
              businessId: source.businessId,
              targetField: proposal.targetField,
              evidenceDocumentId: { not: source.id },
              approvalState: { in: ["PROPOSED", "CONFLICT"] },
              NOT: {
                proposedValue: {
                  equals: proposal.proposedValue as Prisma.InputJsonValue,
                },
              },
            },
            select: { id: true },
          },
        );
        await transaction.passportFieldProvenance.upsert({
          where: {
            evidenceDocumentId_targetField: {
              evidenceDocumentId: source.id,
              targetField: proposal.targetField,
            },
          },
          create: {
            businessId: source.businessId,
            evidenceDocumentId: source.id,
            ...proposal,
            proposedValue: proposal.proposedValue as Prisma.InputJsonValue,
            approvalState: conflicting ? "CONFLICT" : "PROPOSED",
          },
          update: {
            ...proposal,
            proposedValue: proposal.proposedValue as Prisma.InputJsonValue,
            approvalState: conflicting ? "CONFLICT" : "PROPOSED",
            approvedById: null,
            approvedAt: null,
            targetRevisionId: null,
          },
        });
      }
      await transaction.evidenceDocument.update({
        where: { id: source.id },
        data: {
          sourceUrl,
          mediaType,
          size: body.byteLength,
          extractedText: text,
          extractionState: "READY",
          verificationState: "SOURCE_SUPPORTED",
          failureCode: null,
        },
      });
    });
  } catch (error) {
    await prisma.evidenceDocument.update({
      where: { id: source.id },
      data: { extractionState: "FAILED", failureCode: safeFailureCode(error) },
    });
    throw error;
  }
}
