import { NextRequest, NextResponse } from "next/server";

import {
  consumeMagicLink,
  InvalidMagicLinkError,
  sessionCookieName,
  sessionCookieOptions,
} from "@/modules/auth/auth-service";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  if (!token)
    return NextResponse.redirect(new URL("/login?error=invalid", request.url));

  try {
    const sessionToken = await consumeMagicLink(token);
    const response = NextResponse.redirect(new URL("/app", request.url));
    response.cookies.set(sessionCookieName, sessionToken, sessionCookieOptions);
    return response;
  } catch (error) {
    const reason =
      error instanceof InvalidMagicLinkError ? "invalid" : "failed";
    return NextResponse.redirect(
      new URL(`/login?error=${reason}`, request.url),
    );
  }
}
