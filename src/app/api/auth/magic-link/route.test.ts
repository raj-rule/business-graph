import { randomUUID } from "node:crypto";

import { afterAll, describe, expect, it } from "vitest";

import { POST } from "@/app/api/auth/magic-link/route";
import { getPrisma } from "@/lib/db/client";

const email = `route-${randomUUID()}@corporate.test`;

afterAll(async () => {
  await getPrisma().magicLinkToken.deleteMany({
    where: { emailNormalized: email },
  });
});

describe("POST /api/auth/magic-link", () => {
  it("returns the generic response and a fake-provider development link", async () => {
    const response = await POST(
      new Request("http://127.0.0.1:3000/api/auth/magic-link", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "http://127.0.0.1:3000",
        },
        body: JSON.stringify({ email }),
      }),
    );
    expect(response.status).toBe(202);
    await expect(response.json()).resolves.toMatchObject({
      message: expect.any(String),
      developmentUrl: expect.stringContaining("/auth/verify?token="),
    });
  });
});
