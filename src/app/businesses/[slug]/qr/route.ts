import QRCode from "qrcode";

import { serverEnvironment } from "@/lib/env/server";
import { findPublicPassportBySlug } from "@/modules/passports/public-passport-service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const passport = await findPublicPassportBySlug(slug);
  if (!passport) return new Response("Not found", { status: 404 });

  const publicUrl = new URL(
    `/businesses/${encodeURIComponent(slug)}`,
    serverEnvironment.NEXT_PUBLIC_APP_URL,
  );
  const svg = await QRCode.toString(publicUrl.toString(), {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    color: { dark: "#18221d", light: "#ffffff" },
  });
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
