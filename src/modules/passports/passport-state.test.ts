import { describe, expect, it } from "vitest";

import { assertPassportRevisionTransition } from "@/modules/passports/passport-state";

describe("Passport revision state", () => {
  it("allows review and approval in order", () => {
    expect(() =>
      assertPassportRevisionTransition("DRAFT", "IN_REVIEW"),
    ).not.toThrow();
    expect(() =>
      assertPassportRevisionTransition("IN_REVIEW", "APPROVED"),
    ).not.toThrow();
  });

  it("never allows a superseded revision to become active again", () => {
    expect(() =>
      assertPassportRevisionTransition("SUPERSEDED", "APPROVED"),
    ).toThrow();
  });
});
