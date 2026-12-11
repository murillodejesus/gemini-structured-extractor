import { describe, expect, it } from "vitest";
import { EXTRACTION_SCHEMAS, validateExtractedData } from "./extractionSchemas";
import { extractWithDemoEngine } from "../services/demoExtractor";
import { buildGeminiRequest } from "../services/geminiClient";

describe("extractionSchemas & demoExtractor", () => {
  it("extracts and validates expense sample", async () => {
    const res = await extractWithDemoEngine("expense", EXTRACTION_SCHEMAS.expense.sampleInput);
    const validation = validateExtractedData("expense", res.data);
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
  });

  it("extracts and validates invoice sample", async () => {
    const res = await extractWithDemoEngine("invoice", EXTRACTION_SCHEMAS.invoice.sampleInput);
    const validation = validateExtractedData("invoice", res.data);
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
  });

  it("extracts and validates action_items sample", async () => {
    const res = await extractWithDemoEngine("action_items", EXTRACTION_SCHEMAS.action_items.sampleInput);
    const validation = validateExtractedData("action_items", res.data);
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
  });

  it("rejects malformed payloads during validation", () => {
    const validation = validateExtractedData("expense", { merchant: "", totalAmount: "oops" });
    expect(validation.valid).toBe(false);
    expect(validation.errors.length).toBeGreaterThan(0);
  });

  it("builds a valid Gemini structured output payload", () => {
    const payload = buildGeminiRequest("invoice", "Invoice #1");
    expect(payload.generationConfig.responseMimeType).toBe("application/json");
    expect(payload.generationConfig.responseSchema).toEqual(EXTRACTION_SCHEMAS.invoice.responseSchema);
  });
});
