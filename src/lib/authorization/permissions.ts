import type {
  OrganisationRole,
  PlatformOperatorRole,
} from "@/generated/prisma/client";

export const organisationPermissions = [
  "organisation.read",
  "business.manage",
  "business.claim.approve",
  "passport.edit",
  "passport.review",
  "passport.publish",
  "data_request.create",
] as const;

export type OrganisationPermission = (typeof organisationPermissions)[number];

const rolePermissions: Record<
  OrganisationRole,
  readonly OrganisationPermission[]
> = {
  OWNER: organisationPermissions,
  ADMIN: organisationPermissions,
  PASSPORT_EDITOR: ["organisation.read", "passport.edit", "passport.review"],
  OPPORTUNITY_MANAGER: ["organisation.read"],
  EVENT_MANAGER: ["organisation.read"],
  ANALYST: ["organisation.read"],
  VIEWER: ["organisation.read"],
};

export type OrganisationAccess = Readonly<{
  organisationId: string;
  roles: readonly OrganisationRole[];
}>;

export type PlatformGrant = Readonly<{
  id: string;
  role: PlatformOperatorRole;
  actionScope: unknown;
  expiresAt: Date;
}>;

export type AuthenticatedActor = Readonly<{
  userId: string;
  email: string;
  sessionId: string;
  lastVerifiedAt: Date;
  organisations: readonly OrganisationAccess[];
  platformGrants: readonly PlatformGrant[];
}>;

export class AuthenticationRequiredError extends Error {
  constructor() {
    super("Authentication is required");
    this.name = "AuthenticationRequiredError";
  }
}

export class AuthorisationDeniedError extends Error {
  constructor() {
    super("You do not have permission for this action");
    this.name = "AuthorisationDeniedError";
  }
}

export class RecentVerificationRequiredError extends Error {
  constructor() {
    super("Recent identity verification is required");
    this.name = "RecentVerificationRequiredError";
  }
}

export function requireOrganisationPermission(
  actor: AuthenticatedActor,
  organisationId: string,
  permission: OrganisationPermission,
): void {
  const access = actor.organisations.find(
    (entry) => entry.organisationId === organisationId,
  );
  const allowed = access?.roles.some((role) =>
    rolePermissions[role].includes(permission),
  );
  if (!allowed) throw new AuthorisationDeniedError();
}

export function requireRecentVerification(
  actor: AuthenticatedActor,
  maximumAgeMs = 30 * 60 * 1000,
  now = new Date(),
): void {
  if (now.getTime() - actor.lastVerifiedAt.getTime() > maximumAgeMs) {
    throw new RecentVerificationRequiredError();
  }
}

type ActionScope = { actions: string[]; targetIds?: string[] };

function isActionScope(value: unknown): value is ActionScope {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    Array.isArray(candidate.actions) &&
    candidate.actions.every((action) => typeof action === "string") &&
    (candidate.targetIds === undefined ||
      (Array.isArray(candidate.targetIds) &&
        candidate.targetIds.every((id) => typeof id === "string")))
  );
}

export function requirePlatformAction(
  actor: AuthenticatedActor,
  action: string,
  targetId?: string,
  now = new Date(),
): PlatformGrant {
  const grant = actor.platformGrants.find((candidate) => {
    if (candidate.expiresAt <= now || !isActionScope(candidate.actionScope)) {
      return false;
    }
    if (!candidate.actionScope.actions.includes(action)) return false;
    return (
      !targetId ||
      !candidate.actionScope.targetIds ||
      candidate.actionScope.targetIds.includes(targetId)
    );
  });
  if (!grant) throw new AuthorisationDeniedError();
  return grant;
}
