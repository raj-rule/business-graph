import { NextRequest, NextResponse } from "next/server";

import { apiErrorResponse } from "@/lib/http/api-error";
import { assertSameOrigin } from "@/lib/security/same-origin";
import { requireActorFromRequest } from "@/modules/auth/request-actor";
import { createBusinessForActor } from "@/modules/businesses/business-service";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const actor = await requireActorFromRequest(request);
    const result = await createBusinessForActor(actor, await request.json());
    return NextResponse.json(
      { businessId: result.business.id, claimState: result.claim.state },
      { status: 201 },
    );
  } catch (error) {
    return apiErrorResponse(error);
  }
}
