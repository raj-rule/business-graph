import { NextResponse } from "next/server";

import { checkDatabaseConnection } from "@/lib/db/client";
import { logger } from "@/lib/observability/logger";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await checkDatabaseConnection();

    return NextResponse.json(
      { status: "ready", checks: { database: "ok" } },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    logger.error("readiness_check_failed", { error });

    return NextResponse.json(
      { status: "not_ready", checks: { database: "failed" } },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
