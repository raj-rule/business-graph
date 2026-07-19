import { randomUUID } from "node:crypto";

import { afterAll, describe, expect, it } from "vitest";

import { getPrisma } from "@/lib/db/client";
import {
  consumeMagicLink,
  loadActorFromSessionToken,
  requestMagicLink,
} from "@/modules/auth/auth-service";

const prisma = getPrisma();
const email = `magic-${randomUUID()}@example.test`;

afterAll(async () => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (user) await prisma.authSession.deleteMany({ where: { userId: user.id } });
  await prisma.magicLinkToken.deleteMany({ where: { emailNormalized: email } });
  if (user) {
    await prisma.auditEvent.deleteMany({ where: { actorUserId: user.id } });
    await prisma.user.delete({ where: { id: user.id } });
  }
});

describe("magic-link authentication", () => {
  it("creates an expiring one-time link without storing the raw token", async () => {
    const result = await requestMagicLink(email);
    expect(result.developmentUrl).toMatch(
      /^http:\/\/localhost:3000\/auth\/verify\?token=/,
    );
    const token = new URL(result.developmentUrl!).searchParams.get("token")!;
    const stored = await prisma.magicLinkToken.findFirstOrThrow({
      where: { emailNormalized: email },
    });
    expect(stored.tokenHash).not.toContain(token);
    expect(stored.consumedAt).toBeNull();

    const sessionToken = await consumeMagicLink(token);
    const actor = await loadActorFromSessionToken(sessionToken);
    expect(actor?.email).toBe(email);
  });
});
