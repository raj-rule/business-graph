import { NextRequest, NextResponse } from "next/server";

import { apiErrorResponse } from "@/lib/http/api-error";
import { assertSameOrigin } from "@/lib/security/same-origin";
import { requireActorFromRequest } from "@/modules/auth/request-actor";
import { requestBusinessClaimBySlug } from "@/modules/businesses/business-service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    assertSameOrigin(request);
    const actor = await requireActorFromRequest(request);
    const { slug } = await context.params;
    const claim = await requestBusinessClaimBySlug(actor, slug);
    return NextResponse.json(
      { claimId: claim.id, state: claim.state },
      { status: 201 },
    );
  } catch (error) {
    return apiErrorResponse(error);
  }
}
