import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { apiErrorResponse } from "@/lib/http/api-error";
import { assertSameOrigin } from "@/lib/security/same-origin";
import { requireActorFromRequest } from "@/modules/auth/request-actor";
import { createUserDataRequest } from "@/modules/privacy/data-subject-service";

const requestSchema = z.object({
  type: z.enum(["ACCESS", "EXPORT", "CORRECTION", "RESTRICTION", "DELETION"]),
  note: z.string().trim().max(1_000).optional(),
});

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const actor = await requireActorFromRequest(request);
    const input = requestSchema.parse(await request.json());
    const privacyRequest = await createUserDataRequest(
      actor,
      input.type,
      input.note ? { note: input.note } : undefined,
    );
    return NextResponse.json({ requestId: privacyRequest.id }, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
