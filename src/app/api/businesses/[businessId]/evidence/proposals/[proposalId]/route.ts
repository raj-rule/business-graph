import { NextRequest, NextResponse } from "next/server";

import { apiErrorResponse } from "@/lib/http/api-error";
import { assertSameOrigin } from "@/lib/security/same-origin";
import { requireActorFromRequest } from "@/modules/auth/request-actor";
import { decideProposal } from "@/modules/ingestion/ingestion-service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ businessId: string; proposalId: string }> },
) {
  try {
    assertSameOrigin(request);
    const actor = await requireActorFromRequest(request);
    const { businessId, proposalId } = await context.params;
    await decideProposal(actor, businessId, proposalId, await request.json());
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
