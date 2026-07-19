import type { NextRequest } from "next/server";

import {
  AuthenticationRequiredError,
  type AuthenticatedActor,
} from "@/lib/authorization/permissions";
import {
  loadActorFromSessionToken,
  sessionCookieName,
} from "@/modules/auth/auth-service";

export async function actorFromRequest(
  request: NextRequest,
): Promise<AuthenticatedActor | null> {
  return loadActorFromSessionToken(
    request.cookies.get(sessionCookieName)?.value,
  );
}

export async function requireActorFromRequest(
  request: NextRequest,
): Promise<AuthenticatedActor> {
  const actor = await actorFromRequest(request);
  if (!actor) throw new AuthenticationRequiredError();
  return actor;
}
