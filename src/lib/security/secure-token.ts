import { createHmac, randomBytes } from "node:crypto";

import { assertProductionSecrets, serverEnvironment } from "@/lib/env/server";

export function createOpaqueToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSensitiveValue(value: string): string {
  assertProductionSecrets();
  return createHmac("sha256", serverEnvironment.AUTH_TOKEN_PEPPER)
    .update(value)
    .digest("hex");
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function emailDomain(email: string): string {
  return normalizeEmail(email).split("@")[1] ?? "";
}
