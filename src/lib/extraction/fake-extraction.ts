import { z } from "zod";

const proposalSchema = z.object({
  targetField: z.enum([
    "overview.headline",
    "overview.summary",
    "capabilities",
    "productsOrServices",
  ]),
  operation: z.enum(["ADD", "REPLACE"]),
  proposedValue: z.unknown(),
  sourceExcerpt: z.string().min(1).max(1000),
  sourceLocation: z.string().min(1).max(240),
  extractionConfidence: z.number().min(0).max(1),
});

export const extractionResultSchema = z.object({
  schemaVersion: z.literal(1),
  proposals: z.array(proposalSchema).max(4),
});

export type ExtractionResult = z.infer<typeof extractionResultSchema>;

export function extractText(body: Uint8Array, mediaType: string): string {
  if (!["text/plain", "text/markdown", "text/html"].includes(mediaType)) {
    throw new Error("UNSUPPORTED_DOCUMENT_TYPE");
  }
  let text = new TextDecoder("utf-8", { fatal: true }).decode(body);
  if (mediaType === "text/html") {
    text = text
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&");
  }
  const normalised = text.replace(/\s+/g, " ").trim();
  if (!normalised) throw new Error("EMPTY_DOCUMENT");
  return normalised.slice(0, 100_000);
}

function labelledList(text: string, label: string): string[] {
  const match = text.match(new RegExp(`${label}\\s*:\\s*([^.;]+)`, "i"));
  return match?.[1]
    ? match[1]
        .split(",")
        .map((entry) => entry.trim())
        .filter(Boolean)
        .slice(0, 8)
    : [];
}

export function fakeStructuredExtraction(text: string): ExtractionResult {
  const headline = text.split(/[.!?]/)[0]?.trim().slice(0, 200) ?? "";
  const capabilities = labelledList(text, "capabilities");
  const products = labelledList(text, "products(?: and services)?");
  const excerpt = text.slice(0, 1000);
  const proposals: Array<z.infer<typeof proposalSchema>> = [];
  if (headline) {
    proposals.push({
      targetField: "overview.headline",
      operation: "REPLACE",
      proposedValue: headline,
      sourceExcerpt: excerpt,
      sourceLocation: "extracted text, opening statement",
      extractionConfidence: 0.72,
    });
  }
  proposals.push({
    targetField: "overview.summary",
    operation: "REPLACE",
    proposedValue: text.slice(0, 600),
    sourceExcerpt: excerpt,
    sourceLocation: "extracted text, opening section",
    extractionConfidence: 0.66,
  });
  if (capabilities.length) {
    proposals.push({
      targetField: "capabilities",
      operation: "ADD",
      proposedValue: capabilities.map((name) => ({ name })),
      sourceExcerpt: excerpt,
      sourceLocation: "labelled capabilities statement",
      extractionConfidence: 0.84,
    });
  }
  if (products.length) {
    proposals.push({
      targetField: "productsOrServices",
      operation: "ADD",
      proposedValue: products.map((name) => ({ name, type: "PRODUCT" })),
      sourceExcerpt: excerpt,
      sourceLocation: "labelled products statement",
      extractionConfidence: 0.84,
    });
  }
  return extractionResultSchema.parse({ schemaVersion: 1, proposals });
}
