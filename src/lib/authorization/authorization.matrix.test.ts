import { describe, expect, it } from "vitest";

import {
  AuthorisationDeniedError,
  requireOrganisationPermission,
  requirePlatformAction,
  type AuthenticatedActor,
} from "@/lib/authorization/permissions";

const actor: AuthenticatedActor = {
  userId: "user-1",
  email: "owner@example.test",
  sessionId: "session-1",
  lastVerifiedAt: new Date(),
  organisations: [{ organisationId: "org-1", roles: ["PASSPORT_EDITOR"] }],
  platformGrants: [],
};

describe("typed authorisation", () => {
  it("allows a scoped editor to edit but not publish", () => {
    expect(() =>
      requireOrganisationPermission(actor, "org-1", "passport.edit"),
    ).not.toThrow();
    expect(() =>
      requireOrganisationPermission(actor, "org-1", "passport.publish"),
    ).toThrow(AuthorisationDeniedError);
  });

  it("does not convert organisation membership into platform authority", () => {
    expect(() =>
      requirePlatformAction(actor, "business.provisional.create"),
    ).toThrow(AuthorisationDeniedError);
  });
});
