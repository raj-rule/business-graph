import { z } from "zod";

const serverEnvironmentSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
  DATABASE_URL: z
    .string()
    .min(1)
    .default(
      "postgresql://business_graph:business_graph@localhost:5432/business_graph?schema=public",
    ),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  EMAIL_PROVIDER: z.enum(["fake"]).default("fake"),
  AUTH_TOKEN_PEPPER: z
    .string()
    .min(24)
    .default("development-auth-pepper-change-me"),
  EXTRACTION_PROVIDER: z.enum(["fake"]).default("fake"),
  PRIVATE_STORAGE_PATH: z.string().min(1).default(".private-storage"),
  PROVIDER_PROCESSING_APPROVED: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
  ALLOW_PRODUCTION_DOCUMENTS: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
});

const parsedEnvironment = serverEnvironmentSchema.safeParse(process.env);

if (!parsedEnvironment.success) {
  const fields = parsedEnvironment.error.issues.map((issue) =>
    issue.path.join("."),
  );
  throw new Error(`Invalid server environment: ${fields.join(", ")}`);
}

export const serverEnvironment = parsedEnvironment.data;

export function assertProductionSecrets(): void {
  if (
    serverEnvironment.NODE_ENV === "production" &&
    serverEnvironment.AUTH_TOKEN_PEPPER === "development-auth-pepper-change-me"
  ) {
    throw new Error("AUTH_TOKEN_PEPPER must be configured in production");
  }
}

export function productionDocumentIngestionAllowed(): boolean {
  return evaluateProductionDocumentGate(
    serverEnvironment.ALLOW_PRODUCTION_DOCUMENTS,
    serverEnvironment.PROVIDER_PROCESSING_APPROVED,
  );
}

export function evaluateProductionDocumentGate(
  documentsApproved: boolean,
  providerProcessingApproved: boolean,
): boolean {
  return documentsApproved && providerProcessingApproved;
}
