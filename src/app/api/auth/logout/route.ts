import { NextRequest, NextResponse } from "next/server";

import { assertSameOrigin } from "@/lib/security/same-origin";
import {
  revokeSession,
  sessionCookieName,
  sessionCookieOptions,
} from "@/modules/auth/auth-service";

export async function POST(request: NextRequest) {
  assertSameOrigin(request);
  await revokeSession(request.cookies.get(sessionCookieName)?.value);
  const response = NextResponse.redirect(new URL("/", request.url), 303);
  response.cookies.set(sessionCookieName, "", {
    ...sessionCookieOptions,
    maxAge: 0,
  });
  return response;
}
