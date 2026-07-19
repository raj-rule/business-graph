import { describe, expect, it } from "vitest";

import { createPassportSnapshot } from "@/modules/passports/passport-snapshot";

describe("Passport approval snapshot", () => {
  it("has a stable checksum regardless of object key insertion order", () => {
    const first = createPassportSnapshot({ headline: "A", summary: "B" });
    const second = createPassportSnapshot({ summary: "B", headline: "A" });
    expect(first.checksum).toBe(second.checksum);
  });

  it("changes the checksum when approved content changes", () => {
    expect(createPassportSnapshot({ headline: "A" }).checksum).not.toBe(
      createPassportSnapshot({ headline: "B" }).checksum,
    );
  });
});
