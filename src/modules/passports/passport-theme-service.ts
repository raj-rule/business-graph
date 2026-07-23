import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import type { AuthenticatedActor } from "@/lib/authorization/permissions";
import { requireOrganisationPermission } from "@/lib/authorization/permissions";
import { getPrisma } from "@/lib/db/client";
import {
  defaultProfileTheme,
  profileThemeInputSchema,
  type ProfileThemeInput,
} from "@/modules/commercial-profile-theme/profile-theme";

async function themeContext(
  actor: AuthenticatedActor,
  businessId: string,
  prisma: PrismaClient,
) {
  const business = await prisma.business.findUniqueOrThrow({
    where: { id: businessId },
    select: {
      id: true,
      organisationId: true,
      passport: {
        select: {
          draftRevision: {
            select: {
              id: true,
              state: true,
              presentationTheme: true,
              summary: true,
              websiteUrl: true,
            },
          },
        },
      },
    },
  });
  requireOrganisationPermission(
    actor,
    business.organisationId,
    "passport.edit",
  );
  return business;
}

export async function getPassportTheme(
  actor: AuthenticatedActor,
  businessId: string,
  prisma: PrismaClient = getPrisma(),
): Promise<{
  theme: ProfileThemeInput;
  identity: { companyName: string; summary: string; websiteUrl: string };
}> {
  const business = await themeContext(actor, businessId, prisma);
  const stored = business.passport?.draftRevision?.presentationTheme;
  const parsed = profileThemeInputSchema.safeParse(stored);
  const draft = business.passport?.draftRevision;
  const company = await prisma.business.findUniqueOrThrow({
    where: { id: business.id },
    select: { displayName: true },
  });
  return {
    theme: parsed.success ? parsed.data : defaultProfileTheme,
    identity: {
      companyName: company.displayName,
      summary: draft?.summary ?? "",
      websiteUrl: draft?.websiteUrl ?? "",
    },
  };
}

export async function savePassportTheme(
  actor: AuthenticatedActor,
  businessId: string,
  unsafeTheme: unknown,
  prisma: PrismaClient = getPrisma(),
) {
  const theme = profileThemeInputSchema.parse(unsafeTheme);
  const business = await themeContext(actor, businessId, prisma);
  const draft = business.passport?.draftRevision;
  if (!draft || draft.state !== "DRAFT") {
    throw new Error(
      "Create an editable Commercial Profile draft before saving presentation changes",
    );
  }

  const saved = await prisma.passportRevision.update({
    where: { id: draft.id },
    data: { presentationTheme: theme as Prisma.InputJsonValue },
    select: { id: true, presentationTheme: true },
  });
  await prisma.auditEvent.create({
    data: {
      actorUserId: actor.userId,
      organisationId: business.organisationId,
      businessId,
      action: "passport.presentation_theme.saved",
      targetType: "PassportRevision",
      targetId: draft.id,
      safeMetadata: { version: theme.version },
    },
  });
  return saved;
}
