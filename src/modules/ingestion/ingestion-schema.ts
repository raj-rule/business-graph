import { z } from "zod";

export const websiteSourceSchema = z.object({
  url: z.url().max(2048),
});

export const evidenceTypeSchema = z.enum([
  "BROCHURE",
  "CATALOGUE",
  "COMPANY_PROFILE",
  "OTHER",
]);

export const proposalDecisionSchema = z.object({
  decision: z.enum(["accept", "ignore"]),
});
