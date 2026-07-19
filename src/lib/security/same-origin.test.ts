import { describe, expect, it } from "vitest";

import {
  assertSameOrigin,
  InvalidOriginError,
} from "@/lib/security/same-origin";

describe("same-origin mutation protection", () => {
  it("accepts a request from its own runtime origin", () => {
    const request = new Request("http://localhost:3000/api/example", {
      headers: { origin: "http://127.0.0.1:3000" },
    });
    expect(() => assertSameOrigin(request)).not.toThrow();
  });

  it("rejects a cross-site browser mutation", () => {
    const request = new Request("http://127.0.0.1:3000/api/example", {
      headers: { origin: "https://attacker.example" },
    });
    expect(() => assertSameOrigin(request)).toThrow(InvalidOriginError);
  });
});
