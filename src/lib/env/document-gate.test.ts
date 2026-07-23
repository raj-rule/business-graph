import { describe, expect, it } from "vitest";

import { evaluateProductionDocumentGate } from "@/lib/env/server";

describe("production document gate", () => {
  it.each([
    [false, false],
    [true, false],
    [false, true],
  ])("stays closed unless both approvals exist", (documents, provider) => {
    expect(evaluateProductionDocumentGate(documents, provider)).toBe(false);
  });

  it("opens only after document and provider processing approval", () => {
    expect(evaluateProductionDocumentGate(true, true)).toBe(true);
  });
});
