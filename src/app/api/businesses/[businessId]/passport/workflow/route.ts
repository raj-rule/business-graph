import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { apiErrorResponse } from "@/lib/http/api-error";
import { assertSameOrigin } from "@/lib/security/same-origin";
import { requireActorFromRequest } from "@/modules/auth/request-actor";
import {
  approvePassportRevision,
  publishPassport,
  returnPassportToDraft,
  revisePassport,
  submitPassportForReview,
} from "@/modules/passports/passport-service";

const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("submit_review") }),
  z.object({ action: z.literal("return_to_draft") }),
  z.object({ action: z.literal("approve") }),
  z.object({ action: z.literal("publish") }),
  z.object({ action: z.literal("revise") }),
  z.object({ action: z.literal("rollback"), revisionId: z.uuid() }),
]);

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ businessId: string }> },
) {
  try {
    assertSameOrigin(request);
    const actor = await requireActorFromRequest(request);
    const { businessId } = await context.params;
    const command = actionSchema.parse(await request.json());

    if (command.action === "submit_review") {
      await submitPassportForReview(actor, businessId);
    } else if (command.action === "return_to_draft") {
      await returnPassportToDraft(actor, businessId);
    } else if (command.action === "approve") {
      await approvePassportRevision(actor, businessId);
    } else if (command.action === "publish") {
      await publishPassport(actor, businessId);
    } else if (command.action === "revise") {
      await revisePassport(actor, businessId);
    } else {
      await revisePassport(actor, businessId, command.revisionId);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
