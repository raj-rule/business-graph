import { createHash } from "node:crypto";

function canonicalise(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalise);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, child]) => [key, canonicalise(child)]),
    );
  }
  return value;
}

export function createPassportSnapshot(value: unknown): {
  snapshot: unknown;
  checksum: string;
} {
  const snapshot = canonicalise(value);
  const checksum = createHash("sha256")
    .update(JSON.stringify(snapshot))
    .digest("hex");
  return { snapshot, checksum };
}
