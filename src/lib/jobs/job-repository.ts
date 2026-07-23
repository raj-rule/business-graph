import {
  Prisma,
  type OutboxJob,
  type PrismaClient,
} from "@/generated/prisma/client";
import { getPrisma } from "@/lib/db/client";

const LEASE_MS = 60_000;

export async function claimNextJob(
  types: readonly string[],
  prisma: PrismaClient = getPrisma(),
): Promise<OutboxJob | null> {
  if (!types.length) return null;
  return prisma.$transaction(async (transaction) => {
    const [candidate] = await transaction.$queryRaw<Array<{ id: string }>>`
      SELECT "id"
      FROM "OutboxJob"
      WHERE "type" IN (${Prisma.join(types)}) AND (
        ("state" IN ('PENDING', 'FAILED') AND "availableAt" <= NOW())
        OR ("state" = 'RUNNING' AND "leaseExpiresAt" < NOW())
      )
      ORDER BY "availableAt", "createdAt"
      FOR UPDATE SKIP LOCKED
      LIMIT 1
    `;
    if (!candidate) return null;
    return transaction.outboxJob.update({
      where: { id: candidate.id },
      data: {
        state: "RUNNING",
        attempts: { increment: 1 },
        lockedAt: new Date(),
        leaseExpiresAt: new Date(Date.now() + LEASE_MS),
        lastErrorCode: null,
      },
    });
  });
}

export async function completeJob(
  jobId: string,
  prisma: PrismaClient = getPrisma(),
): Promise<void> {
  await prisma.outboxJob.update({
    where: { id: jobId },
    data: {
      state: "SUCCEEDED",
      completedAt: new Date(),
      lockedAt: null,
      leaseExpiresAt: null,
    },
  });
}

export async function failJob(
  job: Pick<OutboxJob, "id" | "attempts" | "maxAttempts">,
  errorCode: string,
  permanent = false,
  prisma: PrismaClient = getPrisma(),
): Promise<void> {
  const exhausted = permanent || job.attempts >= job.maxAttempts;
  const backoffSeconds = Math.min(300, 2 ** Math.max(0, job.attempts - 1));
  await prisma.outboxJob.update({
    where: { id: job.id },
    data: {
      state: exhausted ? "DEAD_LETTER" : "FAILED",
      availableAt: new Date(Date.now() + backoffSeconds * 1000),
      lastErrorCode: errorCode,
      failedAt: exhausted ? new Date() : null,
      lockedAt: null,
      leaseExpiresAt: null,
    },
  });
}
