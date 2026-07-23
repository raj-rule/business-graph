import { z } from "zod";

import type { PrismaClient } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/db/client";
import { claimNextJob, completeJob, failJob } from "@/lib/jobs/job-repository";
import {
  extractEvidenceDocument,
  scanEvidenceDocument,
} from "@/modules/ingestion/ingestion-service";

const evidenceJobPayloadSchema = z.object({
  evidenceDocumentId: z.uuid(),
  businessId: z.uuid(),
});

function errorCode(error: unknown): string {
  const message = error instanceof Error ? error.message : "JOB_FAILED";
  return /^[A-Z0-9_]+$/.test(message) ? message.slice(0, 120) : "JOB_FAILED";
}

export async function processNextJob(
  prisma: PrismaClient = getPrisma(),
): Promise<boolean> {
  const job = await claimNextJob(["evidence.scan", "evidence.extract"], prisma);
  if (!job) return false;
  try {
    if (job.type === "evidence.scan") {
      const payload = evidenceJobPayloadSchema.parse(job.payload);
      await scanEvidenceDocument(payload.evidenceDocumentId, prisma);
    } else if (job.type === "evidence.extract") {
      const payload = evidenceJobPayloadSchema.parse(job.payload);
      await extractEvidenceDocument(payload.evidenceDocumentId, prisma);
    }
    await completeJob(job.id, prisma);
  } catch (error) {
    const code = errorCode(error);
    const permanent = new Set([
      "UNSUPPORTED_DOCUMENT_TYPE",
      "EMPTY_DOCUMENT",
      "DOCUMENT_NOT_CLEAN",
      "INVALID_SCAN_SOURCE",
    ]).has(code);
    await failJob(job, code, permanent, prisma);
  }
  return true;
}
