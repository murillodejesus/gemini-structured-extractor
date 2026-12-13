import { describe, expect, it } from "vitest";
import { EXTRACTION_SCHEMAS, validateExtractedData } from "./extractionSchemas";
import { TRANSLATIONS } from "../i18n/translations";
import { extractWithDemoEngine } from "../services/demoExtractor";
import { buildGeminiRequest } from "../services/geminiClient";

describe("extractionSchemas & demoExtractor", () => {
  it("extracts and validates expense sample", async () => {
    const res = await extractWithDemoEngine("expense", EXTRACTION_SCHEMAS.expense.sampleInput);
    const validation = validateExtractedData("expense", res.data);
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
  });

  it("extracts and validates invoice sample (EN & PT-BR)", async () => {
    const enRes = await extractWithDemoEngine("invoice", EXTRACTION_SCHEMAS.invoice.sampleInput);
    expect(validateExtractedData("invoice", enRes.data).valid).toBe(true);

    const ptRes = await extractWithDemoEngine("invoice", TRANSLATIONS.pt.schemas.invoice.sampleInput);
    expect(validateExtractedData("invoice", ptRes.data).valid).toBe(true);
  });

  it("extracts and validates action_items sample (EN & PT-BR)", async () => {
    const enRes = await extractWithDemoEngine("action_items", EXTRACTION_SCHEMAS.action_items.sampleInput);
    expect(validateExtractedData("action_items", enRes.data).valid).toBe(true);

    const ptRes = await extractWithDemoEngine("action_items", TRANSLATIONS.pt.schemas.action_items.sampleInput);
    expect(validateExtractedData("action_items", ptRes.data).valid).toBe(true);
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
