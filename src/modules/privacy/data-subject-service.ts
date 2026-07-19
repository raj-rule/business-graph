import {
  Prisma,
  type DataSubjectRequestType,
  type PrismaClient,
} from "@/generated/prisma/client";
import type { AuthenticatedActor } from "@/lib/authorization/permissions";
import { requireRecentVerification } from "@/lib/authorization/permissions";
import { getPrisma } from "@/lib/db/client";
import { consumeRateLimit } from "@/lib/security/rate-limit";

export async function createUserDataRequest(
  actor: AuthenticatedActor,
  type: DataSubjectRequestType,
  details: Record<string, unknown> | undefined,
  prisma: PrismaClient = getPrisma(),
) {
  requireRecentVerification(actor);
  await consumeRateLimit(
    "privacy.user_request",
    actor.userId,
    { limit: 5, windowMs: 24 * 60 * 60 * 1000, blockMs: 24 * 60 * 60 * 1000 },
    prisma,
  );
  return prisma.$transaction(async (transaction) => {
    const request = await transaction.dataSubjectRequest.create({
      data: {
        userId: actor.userId,
        verifiedSessionId: actor.sessionId,
        type,
        details: details as Prisma.InputJsonValue | undefined,
      },
    });
    await transaction.auditEvent.create({
      data: {
        actorUserId: actor.userId,
        action: "privacy.user_request.created",
        targetType: "DataSubjectRequest",
        targetId: request.id,
        safeMetadata: { type },
      },
    });
    return request;
  });
}
