import { NextResponse } from "next/server";
import { ZodError } from "zod";

import {
  AuthenticationRequiredError,
  AuthorisationDeniedError,
  RecentVerificationRequiredError,
} from "@/lib/authorization/permissions";
import { RateLimitExceededError } from "@/lib/security/rate-limit";
import { IngestionInputError } from "@/modules/ingestion/ingestion-service";

export function apiErrorResponse(error: unknown) {
  if (error instanceof AuthenticationRequiredError) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }
  if (
    error instanceof AuthorisationDeniedError ||
    error instanceof RecentVerificationRequiredError
  ) {
    return NextResponse.json({ error: error.message }, { status: 403 });
  }
  if (error instanceof RateLimitExceededError) {
    return NextResponse.json(
      { error: error.message },
      {
        status: 429,
        headers: { "Retry-After": String(error.retryAfterSeconds) },
      },
    );
  }
  if (error instanceof IngestionInputError) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: "The submitted information is invalid",
        fields: error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }
  return NextResponse.json(
    { error: "The request could not be completed" },
    { status: 400 },
  );
}
