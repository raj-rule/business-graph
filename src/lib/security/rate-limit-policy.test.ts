import { describe, expect, it } from "vitest";

import { evaluateRateLimit } from "@/lib/security/rate-limit-policy";

const policy = { limit: 2, windowMs: 60_000, blockMs: 120_000 };
const now = new Date("2026-07-19T00:00:00.000Z");

describe("evaluateRateLimit", () => {
  it("blocks after the configured number of requests", () => {
    const decision = evaluateRateLimit(
      { count: 2, windowStartedAt: now, blockedUntil: null },
      policy,
      new Date(now.getTime() + 1_000),
    );

    expect(decision.allowed).toBe(false);
    expect(decision.retryAfterSeconds).toBe(120);
  });

  it("starts a fresh count after the window", () => {
    const decision = evaluateRateLimit(
      { count: 2, windowStartedAt: now, blockedUntil: null },
      policy,
      new Date(now.getTime() + 60_001),
    );

    expect(decision.allowed).toBe(true);
    expect(decision.next.count).toBe(1);
  });
});
