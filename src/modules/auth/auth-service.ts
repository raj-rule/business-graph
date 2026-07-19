import type { PrismaClient } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/db/client";
import { serverEnvironment } from "@/lib/env/server";
import type { AuthenticatedActor } from "@/lib/authorization/permissions";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import {
  createOpaqueToken,
  hashSensitiveValue,
  normalizeEmail,
} from "@/lib/security/secure-token";

const magicLinkLifetimeMs = 15 * 60 * 1000;
const sessionLifetimeMs = 14 * 24 * 60 * 60 * 1000;

export const sessionCookieName = "business_graph_session";

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: serverEnvironment.NODE_ENV === "production",
  path: "/",
  maxAge: Math.floor(sessionLifetimeMs / 1000),
};

export type RequestedMagicLink = Readonly<{
  expiresAt: Date;
  developmentUrl?: string;
}>;

export class InvalidMagicLinkError extends Error {
  constructor() {
    super("This sign-in link is invalid or has expired");
    this.name = "InvalidMagicLinkError";
  }
}

export async function requestMagicLink(
  email: string,
  prisma: PrismaClient = getPrisma(),
): Promise<RequestedMagicLink> {
  const emailNormalized = normalizeEmail(email);
  await consumeRateLimit(
    "auth.magic_link.request",
    emailNormalized,
    { limit: 5, windowMs: 15 * 60 * 1000, blockMs: 30 * 60 * 1000 },
    prisma,
  );

  const rawToken = createOpaqueToken();
  const expiresAt = new Date(Date.now() + magicLinkLifetimeMs);
  const user = await prisma.user.findUnique({
    where: { email: emailNormalized },
    select: { id: true },
  });

  await prisma.$transaction([
    prisma.magicLinkToken.updateMany({
      where: { emailNormalized, consumedAt: null },
      data: { consumedAt: new Date() },
    }),
    prisma.magicLinkToken.create({
      data: {
        emailNormalized,
        tokenHash: hashSensitiveValue(rawToken),
        userId: user?.id,
        expiresAt,
      },
    }),
  ]);

  const verificationUrl = new URL(
    "/auth/verify",
    serverEnvironment.NEXT_PUBLIC_APP_URL,
  );
  verificationUrl.searchParams.set("token", rawToken);

  return {
    expiresAt,
    developmentUrl:
      serverEnvironment.EMAIL_PROVIDER === "fake" &&
      serverEnvironment.NODE_ENV !== "production"
        ? verificationUrl.toString()
        : undefined,
  };
}

export async function consumeMagicLink(
  rawToken: string,
  prisma: PrismaClient = getPrisma(),
): Promise<string> {
  const tokenHash = hashSensitiveValue(rawToken);
  const rawSessionToken = createOpaqueToken();
  const sessionTokenHash = hashSensitiveValue(rawSessionToken);
  const now = new Date();

  await prisma.$transaction(async (transaction) => {
    const magicLink = await transaction.magicLinkToken.findUnique({
      where: { tokenHash },
    });

    if (!magicLink || magicLink.consumedAt || magicLink.expiresAt <= now) {
      throw new InvalidMagicLinkError();
    }

    const consumed = await transaction.magicLinkToken.updateMany({
      where: { id: magicLink.id, consumedAt: null, expiresAt: { gt: now } },
      data: { consumedAt: now },
    });
    if (consumed.count !== 1) throw new InvalidMagicLinkError();

    const user = await transaction.user.upsert({
      where: { email: magicLink.emailNormalized },
      update: { emailVerifiedAt: now },
      create: {
        email: magicLink.emailNormalized,
        emailVerifiedAt: now,
      },
    });

    await transaction.authSession.create({
      data: {
        userId: user.id,
        tokenHash: sessionTokenHash,
        expiresAt: new Date(now.getTime() + sessionLifetimeMs),
        lastVerifiedAt: now,
      },
    });

    await transaction.auditEvent.create({
      data: {
        actorUserId: user.id,
        action: "auth.session.created",
        targetType: "User",
        targetId: user.id,
      },
    });
  });

  return rawSessionToken;
}

export async function loadActorFromSessionToken(
  rawSessionToken: string | undefined,
  prisma: PrismaClient = getPrisma(),
): Promise<AuthenticatedActor | null> {
  if (!rawSessionToken) return null;

  const now = new Date();
  const session = await prisma.authSession.findUnique({
    where: { tokenHash: hashSensitiveValue(rawSessionToken) },
    select: {
      id: true,
      lastVerifiedAt: true,
      expiresAt: true,
      revokedAt: true,
      user: {
        select: {
          id: true,
          email: true,
          memberships: {
            where: { state: "ACTIVE" },
            select: {
              organisationId: true,
              organisation: { select: { status: true } },
              roleAssignments: {
                where: { revokedAt: null },
                select: { role: true, expiresAt: true, scopeType: true },
              },
            },
          },
          platformGrants: {
            where: { state: "ACTIVE", expiresAt: { gt: now } },
            select: {
              id: true,
              role: true,
              actionScope: true,
              expiresAt: true,
            },
          },
        },
      },
    },
  });

  if (!session || session.revokedAt || session.expiresAt <= now) return null;

  return {
    userId: session.user.id,
    email: session.user.email,
    sessionId: session.id,
    lastVerifiedAt: session.lastVerifiedAt,
    organisations: session.user.memberships
      .filter((membership) => membership.organisation.status === "ACTIVE")
      .map((membership) => ({
        organisationId: membership.organisationId,
        roles: membership.roleAssignments
          .filter(
            (assignment) =>
              assignment.scopeType === "ORGANISATION" &&
              (!assignment.expiresAt || assignment.expiresAt > now),
          )
          .map((assignment) => assignment.role),
      })),
    platformGrants: session.user.platformGrants,
  };
}

export async function revokeSession(
  rawSessionToken: string | undefined,
  prisma: PrismaClient = getPrisma(),
): Promise<void> {
  if (!rawSessionToken) return;
  await prisma.authSession.updateMany({
    where: { tokenHash: hashSensitiveValue(rawSessionToken), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
