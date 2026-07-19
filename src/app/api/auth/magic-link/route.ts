import { NextResponse } from "next/server";
import { z } from "zod";

import { RateLimitExceededError } from "@/lib/security/rate-limit";
import { assertSameOrigin } from "@/lib/security/same-origin";
import { logger } from "@/lib/observability/logger";
import { requestMagicLink } from "@/modules/auth/auth-service";

const requestSchema = z.object({ email: z.email().max(320) });

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const parsed = requestSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Enter a valid email address" },
        { status: 400 },
      );
    }

    const result = await requestMagicLink(parsed.data.email);
    const developmentUrl = result.developmentUrl
      ? new URL(
          `${new URL(result.developmentUrl).pathname}${new URL(result.developmentUrl).search}`,
          new URL(request.headers.get("origin") ?? request.url).origin,
        ).toString()
      : undefined;
    return NextResponse.json(
      {
        message: "If the address can receive sign-in links, one is on its way.",
        developmentUrl,
      },
      { status: 202 },
    );
  } catch (error) {
    if (error instanceof RateLimitExceededError) {
      return NextResponse.json(
        { error: "Too many sign-in requests. Try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(error.retryAfterSeconds) },
        },
      );
    }
    logger.error("auth.magic_link.request_failed", { error });
    return NextResponse.json(
      { error: "Unable to request a sign-in link" },
      { status: 400 },
    );
  }
}
