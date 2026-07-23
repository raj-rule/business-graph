import { NextRequest, NextResponse } from "next/server";

import { apiErrorResponse } from "@/lib/http/api-error";
import { assertSameOrigin } from "@/lib/security/same-origin";
import { requireActorFromRequest } from "@/modules/auth/request-actor";
import {
  createDocumentSource,
  createWebsiteSource,
} from "@/modules/ingestion/ingestion-service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ businessId: string }> },
) {
  try {
    assertSameOrigin(request);
    const actor = await requireActorFromRequest(request);
    const { businessId } = await context.params;
    if (
      request.headers.get("content-type")?.startsWith("multipart/form-data")
    ) {
      const form = await request.formData();
      const file = form.get("document");
      if (!(file instanceof File)) throw new Error("A document is required");
      const source = await createDocumentSource(actor, businessId, {
        filename: file.name,
        mediaType: file.type || "application/octet-stream",
        body: new Uint8Array(await file.arrayBuffer()),
        evidenceType: String(form.get("evidenceType") ?? "OTHER"),
        isDemonstration: form.get("isDemonstration") === "true",
      });
      return NextResponse.json({ sourceId: source.id }, { status: 201 });
    }
    const source = await createWebsiteSource(
      actor,
      businessId,
      await request.json(),
    );
    return NextResponse.json({ sourceId: source.id }, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
