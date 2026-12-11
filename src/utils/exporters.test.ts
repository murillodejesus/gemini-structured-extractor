import { describe, expect, it } from "vitest";
import { extractedRecordToCsv } from "./exporters";
import type { ExpenseExtraction } from "../schemas/extractionSchemas";

describe("extractedRecordToCsv", () => {
  it("formats expense records with proper CSV escaping", () => {
    const record: ExpenseExtraction = {
      merchant: 'Market, "Central"',
      date: "2026-04-12",
      currency: "BRL",
      totalAmount: 50,
      paymentMethod: "PIX",
      category: "Groceries",
      lineItems: [{ name: "Coffee 500g", quantity: 1, unitPrice: 50 }],
    };

    const csv = extractedRecordToCsv("expense", record);
    const lines = csv.split("\n");
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain('"Market, ""Central"""');
    expect(lines[1]).toContain("Coffee 500g");
  });
});
