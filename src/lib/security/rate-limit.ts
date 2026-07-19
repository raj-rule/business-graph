import { randomUUID } from "node:crypto";

import type { PrismaClient } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/db/client";
import { hashSensitiveValue } from "@/lib/security/secure-token";
import {
  evaluateRateLimit,
  type RateLimitPolicy,
} from "@/lib/security/rate-limit-policy";

export class RateLimitExceededError extends Error {
  constructor(public readonly retryAfterSeconds: number) {
    super("Too many requests");
    this.name = "RateLimitExceededError";
  }
}

export async function consumeRateLimit(
  action: string,
  subject: string,
  policy: RateLimitPolicy,
  prisma: PrismaClient = getPrisma(),
): Promise<void> {
  const subjectHash = hashSensitiveValue(subject);

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const decision = await prisma.$transaction(async (transaction) => {
        await transaction.$queryRaw`
          SELECT "id"
          FROM "RateLimitBucket"
          WHERE "action" = ${action} AND "subjectHash" = ${subjectHash}
          FOR UPDATE
        `;

        const current = await transaction.rateLimitBucket.findUnique({
          where: { action_subjectHash: { action, subjectHash } },
        });
        const decision = evaluateRateLimit(current, policy, new Date());

        await transaction.rateLimitBucket.upsert({
          where: { action_subjectHash: { action, subjectHash } },
          create: {
            id: randomUUID(),
            action,
            subjectHash,
            ...decision.next,
          },
          update: decision.next,
        });

        return decision;
      });
      if (!decision.allowed) {
        throw new RateLimitExceededError(decision.retryAfterSeconds);
      }
      return;
    } catch (error) {
      if (error instanceof RateLimitExceededError) throw error;
      if (attempt === 1) throw error;
    }
  }
}
