import { NextRequest, NextResponse } from "next/server";

import { apiErrorResponse } from "@/lib/http/api-error";
import { assertSameOrigin } from "@/lib/security/same-origin";
import { requireActorFromRequest } from "@/modules/auth/request-actor";
import {
  getPassportTheme,
  savePassportTheme,
} from "@/modules/passports/passport-theme-service";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ businessId: string }> },
) {
  try {
    const actor = await requireActorFromRequest(request);
    const { businessId } = await context.params;
    return NextResponse.json(await getPassportTheme(actor, businessId));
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
    await savePassportTheme(actor, businessId, await request.json());
    return NextResponse.json({ saved: true });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
