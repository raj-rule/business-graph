import type {
  PlatformOperatorRole,
  PrismaClient,
} from "@/generated/prisma/client";
import type { AuthenticatedActor } from "@/lib/authorization/permissions";
import {
  requirePlatformAction,
  requireRecentVerification,
} from "@/lib/authorization/permissions";
import { getPrisma } from "@/lib/db/client";

export const platformActions = [
  "business.provisional.create",
  "business.claim.review",
  "business.duplicate.review",
  "business.ownership.transfer",
  "business.legal_hold.manage",
  "business.deletion.override",
  "platform.grant.escalate",
] as const;

export type PlatformAction = (typeof platformActions)[number];

export async function requestTwoPersonPlatformAction(
  actor: AuthenticatedActor,
  input: {
    action: PlatformAction;
    targetType: string;
    targetId: string;
    safeReason: string;
    requiredApproverRole: PlatformOperatorRole;
  },
  prisma: PrismaClient = getPrisma(),
) {
  requireRecentVerification(actor);
  requirePlatformAction(actor, input.action, input.targetId);
  return prisma.platformActionApproval.create({
    data: {
      action: input.action,
      targetType: input.targetType.slice(0, 120),
      targetId: input.targetId,
      safeReason: input.safeReason.slice(0, 500),
      requesterId: actor.userId,
      requiredApproverRole: input.requiredApproverRole,
      approvalExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
    },
  });
}

export async function decideTwoPersonPlatformAction(
  actor: AuthenticatedActor,
  approvalId: string,
  decision: "APPROVED" | "REJECTED",
  prisma: PrismaClient = getPrisma(),
) {
  requireRecentVerification(actor);
  const approval = await prisma.platformActionApproval.findUniqueOrThrow({
    where: { id: approvalId },
  });
  if (approval.requesterId === actor.userId) {
    throw new Error("The requesting operator cannot approve the same action");
  }
  if (
    approval.state !== "PENDING" ||
    approval.approvalExpiresAt <= new Date()
  ) {
    throw new Error("This platform action approval is no longer pending");
  }
  const grant = requirePlatformAction(
    actor,
    "platform.action.approve",
    approvalId,
  );
  if (
    grant.role !== approval.requiredApproverRole &&
    grant.role !== "PLATFORM_ADMIN"
  ) {
    throw new Error("The operator does not hold the required approver role");
  }
  return prisma.platformActionApproval.update({
    where: { id: approval.id },
    data: { state: decision, approverId: actor.userId, decidedAt: new Date() },
  });
}

export async function consumeApprovedPlatformAction(
  actor: AuthenticatedActor,
  approvalId: string,
  action: PlatformAction,
  targetId: string,
  executionAuditRef: string,
  prisma: PrismaClient = getPrisma(),
) {
  requireRecentVerification(actor);
  requirePlatformAction(actor, action, targetId);
  const changed = await prisma.platformActionApproval.updateMany({
    where: {
      id: approvalId,
      action,
      targetId,
      state: "APPROVED",
      approvalExpiresAt: { gt: new Date() },
      approverId: { not: actor.userId },
    },
    data: {
      state: "EXECUTED",
      executedAt: new Date(),
      executionAuditRef: executionAuditRef.slice(0, 200),
    },
  });
  if (changed.count !== 1)
    throw new Error("A valid two-person approval is required");
}
