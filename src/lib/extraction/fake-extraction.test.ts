import { describe, expect, it } from "vitest";

import {
  extractText,
  fakeStructuredExtraction,
} from "@/lib/extraction/fake-extraction";

describe("fake extraction adapter", () => {
  it("creates only strict supported proposals with source evidence", () => {
    const text = extractText(
      new TextEncoder().encode(
        "Acme builds industrial systems. Capabilities: CNC machining, prototyping. Products: pump, valve.",
      ),
      "text/plain",
    );
    const result = fakeStructuredExtraction(text);

    expect(result.schemaVersion).toBe(1);
    expect(result.proposals.map((proposal) => proposal.targetField)).toEqual([
      "overview.headline",
      "overview.summary",
      "capabilities",
      "productsOrServices",
    ]);
    expect(result.proposals.every((proposal) => proposal.sourceExcerpt)).toBe(
      true,
    );
  });

  it("rejects unsupported documents instead of inventing content", () => {
    expect(() =>
      extractText(new Uint8Array([1, 2, 3]), "application/pdf"),
    ).toThrow("UNSUPPORTED_DOCUMENT_TYPE");
  });
});
