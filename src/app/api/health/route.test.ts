import { describe, expect, it } from "vitest";

import { GET } from "./route";

describe("GET /api/health", () => {
  it("returns a non-cached liveness response", async () => {
    const response = GET();
    const body = (await response.json()) as { service: string; status: string };

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(body).toMatchObject({
      service: "business-graph-web",
      status: "ok",
    });
  });
});
