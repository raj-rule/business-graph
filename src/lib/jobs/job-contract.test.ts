import { describe, expect, it } from "vitest";

import { jobEnvelopeSchema } from "./job-contract";

describe("jobEnvelopeSchema", () => {
  it("accepts versioned idempotent jobs", () => {
    const result = jobEnvelopeSchema.safeParse({
      type: "passport.index",
      schemaVersion: 1,
      idempotencyKey: "passport:123:revision:456",
      attempt: 0,
      nextAttemptAt: new Date().toISOString(),
      traceId: "trace-123",
      payload: { businessId: "123" },
    });

    expect(result.success).toBe(true);
  });

  it("rejects jobs without an idempotency key", () => {
    const result = jobEnvelopeSchema.safeParse({
      type: "passport.index",
      schemaVersion: 1,
      idempotencyKey: "",
      attempt: 0,
      nextAttemptAt: new Date().toISOString(),
      traceId: "trace-123",
      payload: {},
    });

    expect(result.success).toBe(false);
  });
});
