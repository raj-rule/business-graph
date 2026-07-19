import { NextRequest, NextResponse } from "next/server";

import { apiErrorResponse } from "@/lib/http/api-error";
import { assertSameOrigin } from "@/lib/security/same-origin";
import { requireActorFromRequest } from "@/modules/auth/request-actor";
import {
  getOrCreatePassportDraft,
  savePassportDraft,
} from "@/modules/passports/passport-service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ businessId: string }> },
) {
  try {
    assertSameOrigin(request);
    const actor = await requireActorFromRequest(request);
    const { businessId } = await context.params;
    const draft = await getOrCreatePassportDraft(actor, businessId);
    return NextResponse.json({ revisionId: draft.id }, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ businessId: string }> },
) {
  try {
    assertSameOrigin(request);
    const actor = await requireActorFromRequest(request);
    const { businessId } = await context.params;
    const revision = await savePassportDraft(
      actor,
      businessId,
      await request.json(),
    );
    return NextResponse.json({ revisionId: revision.id });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
