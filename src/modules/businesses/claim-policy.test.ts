import { describe, expect, it } from "vitest";

import { decideBusinessClaim } from "@/modules/businesses/claim-policy";

describe("business claim policy", () => {
  it("approves the first matching corporate-domain claimant", () => {
    expect(
      decideBusinessClaim({
        claimantEmail: "owner@acme.in",
        websiteDomain: "www.acme.in",
        hasExistingOwner: false,
      }).state,
    ).toBe("APPROVED");
  });

  it("routes free email and mismatched domains to manual review", () => {
    expect(
      decideBusinessClaim({
        claimantEmail: "owner@gmail.com",
        websiteDomain: "acme.in",
        hasExistingOwner: false,
      }).method,
    ).toBe("MANUAL_REVIEW");
  });

  it("requires an existing owner to approve later owners", () => {
    expect(
      decideBusinessClaim({
        claimantEmail: "second@acme.in",
        websiteDomain: "acme.in",
        hasExistingOwner: true,
      }).method,
    ).toBe("EXISTING_OWNER_INVITE");
  });
});
