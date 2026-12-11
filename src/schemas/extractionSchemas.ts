export type SchemaId = "expense" | "invoice" | "action_items";

export interface ExpenseLineItem {
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface ExpenseExtraction {
  merchant: string;
  date: string;
  currency: string;
  totalAmount: number;
  paymentMethod: string;
  category: string;
  lineItems: ExpenseLineItem[];
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  amount: number;
}

export interface InvoiceExtraction {
  invoiceNumber: string;
  vendor: string;
  customer: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  subtotal: number;
  tax: number;
  total: number;
  status: "paid" | "pending" | "overdue";
  lineItems: InvoiceLineItem[];
}

export interface ActionTask {
  title: string;
  owner: string;
  dueDate: string;
  priority: "high" | "medium" | "low";
}

export interface ActionItemsExtraction {
  summary: string;
  sentiment: "positive" | "neutral" | "urgent";
  tasks: ActionTask[];
  tags: string[];
}

export type ExtractedRecord =
  | ExpenseExtraction
  | InvoiceExtraction
  | ActionItemsExtraction;

export interface SchemaPreset {
  id: SchemaId;
  label: string;
  shortDescription: string;
  systemInstruction: string;
  sampleLabel: string;
  sampleInput: string;
  responseSchema: Record<string, unknown>;
}

export const EXTRACTION_SCHEMAS: Record<SchemaId, SchemaPreset> = {
  expense: {
    id: "expense",
    label: "Receipt / Expense",
    shortDescription: "Extract merchant, totals, payment method, category, and line items from receipts or SMS alerts.",
    systemInstruction:
      "You are a deterministic structured-data extraction engine. Parse the unstructured receipt or expense text into the exact JSON schema provided. Normalize dates to YYYY-MM-DD and monetary values to numbers.",
    sampleLabel: "Brazilian NFC-e Receipt",
    sampleInput: `SUPERMERCADO CENTRAL LTDA — São Bento do Sul, SC
Data: 2026-04-12 18:42
NFC-e #00048291

1x Cafe Especial Graos 500g      R$ 34,90
2x Leite Integral 1L             R$ 11,80
1x Pao Artesanal Integral        R$ 12,50
3x Banana Prata (kg)             R$ 20,70

TOTAL A PAGAR: R$ 79,90
Forma de pagamento: Cartao de Credito (Nubank)
Categoria sugerida: Mercado`,
    responseSchema: {
      type: "OBJECT",
      properties: {
        merchant: { type: "STRING" },
        date: { type: "STRING", description: "ISO 8601 date YYYY-MM-DD" },
        currency: { type: "STRING", description: "3-letter ISO currency code (e.g. BRL, USD)" },
        totalAmount: { type: "NUMBER" },
        paymentMethod: { type: "STRING" },
        category: { type: "STRING" },
        lineItems: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              name: { type: "STRING" },
              quantity: { type: "NUMBER" },
              unitPrice: { type: "NUMBER" },
            },
            required: ["name", "quantity", "unitPrice"],
          },
        },
      },
      required: [
        "merchant",
        "date",
        "currency",
        "totalAmount",
        "paymentMethod",
        "category",
        "lineItems",
      ],
    },
  },

  invoice: {
    id: "invoice",
    label: "Invoice / Billing",
    shortDescription: "Normalize vendor invoices, due dates, tax totals, and billable items into strict JSON.",
    systemInstruction:
      "Extract invoice metadata and line items into the provided JSON schema. Return numbers without currency symbols and dates in YYYY-MM-DD format.",
    sampleLabel: "Cloud Infrastructure Invoice",
    sampleInput: `INVOICE #INV-2026-0842
From: Northstar Cloud Services Inc.
Bill To: Murillo Studio Digital
Issue Date: 2026-04-01
Due Date: 2026-04-15
Status: Pending

Services:
- Managed PostgreSQL Cluster (1 month): $25.00
- Object Storage & CDN Bandwidth (200 GB): $12.00
- Automated Daily Snapshots (1 unit): $5.00

Subtotal: $42.00
Tax (8%): $3.36
Total Due: $45.36 USD`,
    responseSchema: {
      type: "OBJECT",
      properties: {
        invoiceNumber: { type: "STRING" },
        vendor: { type: "STRING" },
        customer: { type: "STRING" },
        issueDate: { type: "STRING" },
        dueDate: { type: "STRING" },
        currency: { type: "STRING" },
        subtotal: { type: "NUMBER" },
        tax: { type: "NUMBER" },
        total: { type: "NUMBER" },
        status: { type: "STRING", enum: ["paid", "pending", "overdue"] },
        lineItems: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              description: { type: "STRING" },
              quantity: { type: "NUMBER" },
              amount: { type: "NUMBER" },
            },
            required: ["description", "quantity", "amount"],
          },
        },
      },
      required: [
        "invoiceNumber",
        "vendor",
        "customer",
        "issueDate",
        "dueDate",
        "currency",
        "subtotal",
        "tax",
        "total",
        "status",
        "lineItems",
      ],
    },
  },

  action_items: {
    id: "action_items",
    label: "Voice Note / Tasks",
    shortDescription: "Turn raw voice transcripts or meeting notes into prioritized, assignable tasks.",
    systemInstruction:
      "Extract a concise summary, overall tone, tags, and structured action items with owners, due dates, and priorities from the transcript.",
    sampleLabel: "Product Sync Transcript",
    sampleInput: `Voice memo — Sprint Review (2026-04-10):
Hey team, quick recap from today's release check.
1) Murillo needs to finalize the Supabase Row Level Security policies for shared expense splits by 2026-04-14 — high priority before production rollout.
2) Ana will export the OFX test fixtures and verify CSV encoding by 2026-04-16 (medium priority).
3) Lucas can update the PWA offline cache manifest next week by 2026-04-20 (low priority).
Overall everyone is excited about v1.9 launch!`,
    responseSchema: {
      type: "OBJECT",
      properties: {
        summary: { type: "STRING" },
        sentiment: { type: "STRING", enum: ["positive", "neutral", "urgent"] },
        tasks: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              title: { type: "STRING" },
              owner: { type: "STRING" },
              dueDate: { type: "STRING" },
              priority: { type: "STRING", enum: ["high", "medium", "low"] },
            },
            required: ["title", "owner", "dueDate", "priority"],
          },
        },
        tags: {
          type: "ARRAY",
          items: { type: "STRING" },
        },
      },
      required: ["summary", "sentiment", "tasks", "tags"],
    },
  },
};

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateExtractedData(
  schemaId: SchemaId,
  data: unknown
): ValidationResult {
  const errors: string[] = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { valid: false, errors: ["Root value must be a JSON object."] };
  }

  const record = data as Record<string, unknown>;

  if (schemaId === "expense") {
    const reqStrings = ["merchant", "date", "currency", "paymentMethod", "category"];
    for (const key of reqStrings) {
      if (typeof record[key] !== "string" || !String(record[key]).trim()) {
        errors.push(`Field "${key}" must be a non-empty string.`);
      }
    }
    if (typeof record.totalAmount !== "number" || Number.isNaN(record.totalAmount)) {
      errors.push('Field "totalAmount" must be a valid number.');
    }
    if (!Array.isArray(record.lineItems)) {
      errors.push('Field "lineItems" must be an array.');
    } else {
      record.lineItems.forEach((item, idx) => {
        const entry = item as Record<string, unknown>;
        if (!entry || typeof entry.name !== "string" || typeof entry.quantity !== "number" || typeof entry.unitPrice !== "number") {
          errors.push(`lineItems[${idx}] is missing valid name/quantity/unitPrice.`);
        }
      });
    }
  } else if (schemaId === "invoice") {
    const reqStrings = ["invoiceNumber", "vendor", "customer", "issueDate", "dueDate", "currency"];
    for (const key of reqStrings) {
      if (typeof record[key] !== "string" || !String(record[key]).trim()) {
        errors.push(`Field "${key}" must be a non-empty string.`);
      }
    }
    for (const numKey of ["subtotal", "tax", "total"]) {
      if (typeof record[numKey] !== "number" || Number.isNaN(record[numKey])) {
        errors.push(`Field "${numKey}" must be a valid number.`);
      }
    }
    if (!["paid", "pending", "overdue"].includes(String(record.status))) {
      errors.push('Field "status" must be "paid", "pending", or "overdue".');
    }
    if (!Array.isArray(record.lineItems)) {
      errors.push('Field "lineItems" must be an array.');
    }
  } else if (schemaId === "action_items") {
    if (typeof record.summary !== "string" || !record.summary.trim()) {
      errors.push('Field "summary" must be a non-empty string.');
    }
    if (!["positive", "neutral", "urgent"].includes(String(record.sentiment))) {
      errors.push('Field "sentiment" must be "positive", "neutral", or "urgent".');
    }
    if (!Array.isArray(record.tasks)) {
      errors.push('Field "tasks" must be an array.');
    }
    if (!Array.isArray(record.tags)) {
      errors.push('Field "tags" must be an array.');
    }
  }

  return { valid: errors.length === 0, errors };
}
