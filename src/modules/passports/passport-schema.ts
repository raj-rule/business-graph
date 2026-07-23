import { z } from "zod";

import { profileThemeInputSchema } from "@/modules/commercial-profile-theme/profile-theme";

const visibility = z.enum(["PUBLIC", "RESTRICTED", "PRIVATE"]);
const optionalText = (maximum: number) =>
  z
    .string()
    .trim()
    .max(maximum)
    .optional()
    .transform((value) => value || undefined);

export const passportDraftSchema = z.object({
  presentationTheme: profileThemeInputSchema.nullable().optional(),
  headline: optionalText(200),
  summary: optionalText(5_000),
  websiteUrl: z
    .union([z.url().max(500), z.literal("")])
    .transform((value) => value || undefined),
  overviewVisibility: visibility,
  capabilities: z
    .array(
      z.object({
        name: z.string().trim().min(2).max(180),
        description: optionalText(2_000),
        categories: z.array(z.string().trim().min(1).max(100)).max(10),
        industriesServed: z.array(z.string().trim().min(1).max(160)).max(10),
        capacityStatement: optionalText(500),
        visibility,
      }),
    )
    .max(30),
  productsOrServices: z
    .array(
      z.object({
        type: z.enum(["PRODUCT", "SERVICE"]),
        name: z.string().trim().min(2).max(180),
        description: optionalText(2_000),
        category: optionalText(160),
        visibility,
      }),
    )
    .max(30),
  offers: z
    .array(
      z.object({
        id: z.uuid().optional(),
        type: z.string().trim().min(2).max(120),
        description: z.string().trim().min(3).max(3_000),
        geography: optionalText(200),
        validUntil: z.iso.datetime().optional(),
        visibility,
      }),
    )
    .max(20),
  requirements: z
    .array(
      z.object({
        id: z.uuid().optional(),
        type: z.string().trim().min(2).max(120),
        description: z.string().trim().min(3).max(3_000),
        geography: optionalText(200),
        validUntil: z.iso.datetime().optional(),
        visibility,
      }),
    )
    .max(20),
});

export type PassportDraftInput = z.input<typeof passportDraftSchema>;
export type PassportDraftData = z.output<typeof passportDraftSchema>;

export function calculateCompleteness(input: PassportDraftData): number {
  const checks = [
    Boolean(input.headline),
    Boolean(input.summary),
    Boolean(input.websiteUrl),
    input.capabilities.length > 0,
    input.productsOrServices.length > 0,
    input.offers.length > 0 || input.requirements.length > 0,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
