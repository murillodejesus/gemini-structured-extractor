import {
  EXTRACTION_SCHEMAS,
  type ActionItemsExtraction,
  type ExpenseExtraction,
  type ExtractedRecord,
  type InvoiceExtraction,
  type SchemaId,
} from "../schemas/extractionSchemas";
import { TRANSLATIONS } from "../i18n/translations";
import type { ExtractionResponse } from "./geminiClient";

function parseMoney(raw: string): number {
  const cleaned = raw.replace(/[^\d.,-]/g, "").trim();
  if (!cleaned) return 0;
  // Handle Brazilian decimal comma (e.g. 79,90 or 1.234,56)
  if (cleaned.includes(",") && (!cleaned.includes(".") || cleaned.lastIndexOf(",") > cleaned.lastIndexOf("."))) {
    return Number(cleaned.replace(/\./g, "").replace(",", ".")) || 0;
  }
  return Number(cleaned.replace(/,/g, "")) || 0;
}

function parseExpenseDemo(text: string): ExpenseExtraction {
  if (
    text.trim() === EXTRACTION_SCHEMAS.expense.sampleInput.trim() ||
    text.trim() === TRANSLATIONS.pt.schemas.expense.sampleInput.trim()
  ) {
    return {
      merchant: "Supermercado Central Ltda",
      date: "2026-04-12",
      currency: "BRL",
      totalAmount: 79.9,
      paymentMethod: "Cartão de Crédito (Nubank)",
      category: "Mercado / Groceries",
      lineItems: [
        { name: "Cafe Especial Graos 500g", quantity: 1, unitPrice: 34.9 },
        { name: "Leite Integral 1L", quantity: 2, unitPrice: 5.9 },
        { name: "Pao Artesanal Integral", quantity: 1, unitPrice: 12.5 },
        { name: "Banana Prata (kg)", quantity: 3, unitPrice: 6.9 },
      ],
    };
  }

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const merchant = (lines[0] || "Unknown Merchant").split("—")[0].trim();
  const dateMatch = text.match(/(\d{4}-\d{2}-\d{2})/);
  const currency = /R\$|BRL/i.test(text) ? "BRL" : /EUR|€/i.test(text) ? "EUR" : "USD";
  const totalMatch = text.match(/total[^\d]*([\d.,]+)/i);

  const lineItems: ExpenseExtraction["lineItems"] = [];
  for (const line of lines) {
    const itemMatch = line.match(/^(\d+)\s*x\s+(.+?)\s+(?:R\$|\$|€)\s*([\d.,]+)$/i);
    if (itemMatch) {
      const qty = Number(itemMatch[1]) || 1;
      const lineTotal = parseMoney(itemMatch[3]);
      lineItems.push({
        name: itemMatch[2].trim(),
        quantity: qty,
        unitPrice: Number((lineTotal / qty).toFixed(2)),
      });
    }
  }

  const computedTotal =
    totalMatch
      ? parseMoney(totalMatch[1])
      : Number(lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0).toFixed(2));

  const paymentMatch = text.match(/(?:payment|pagamento|card|cart[aã]o|pix)[:\s-]+(.+)/i);
  const categoryMatch = text.match(/(?:category|categoria)[^:\n]*:\s*(.+)/i);

  return {
    merchant,
    date: dateMatch ? dateMatch[1] : new Date().toISOString().slice(0, 10),
    currency,
    totalAmount: computedTotal,
    paymentMethod: paymentMatch ? paymentMatch[1].trim() : "Card",
    category: categoryMatch ? categoryMatch[1].trim() : "General",
    lineItems: lineItems.length > 0 ? lineItems : [{ name: "Parsed Expense", quantity: 1, unitPrice: computedTotal }],
  };
}

function parseInvoiceDemo(text: string): InvoiceExtraction {
  if (text.trim() === EXTRACTION_SCHEMAS.invoice.sampleInput.trim()) {
    return {
      invoiceNumber: "INV-2026-0842",
      vendor: "Northstar Cloud Services Inc.",
      customer: "Murillo Studio Digital",
      issueDate: "2026-04-01",
      dueDate: "2026-04-15",
      currency: "USD",
      subtotal: 42,
      tax: 3.36,
      total: 45.36,
      status: "pending",
      lineItems: [
        { description: "Managed PostgreSQL Cluster (1 month)", quantity: 1, amount: 25 },
        { description: "Object Storage & CDN Bandwidth (200 GB)", quantity: 1, amount: 12 },
        { description: "Automated Daily Snapshots (1 unit)", quantity: 1, amount: 5 },
      ],
    };
  }

  if (text.trim() === TRANSLATIONS.pt.schemas.invoice.sampleInput.trim()) {
    return {
      invoiceNumber: "INV-2026-0842",
      vendor: "Northstar Cloud Services Ltda.",
      customer: "Murillo Studio Digital",
      issueDate: "2026-04-01",
      dueDate: "2026-04-15",
      currency: "BRL",
      subtotal: 210,
      tax: 16.8,
      total: 226.8,
      status: "pending",
      lineItems: [
        { description: "Cluster PostgreSQL Gerenciado (1 mês)", quantity: 1, amount: 125 },
        { description: "Object Storage & CDN (200 GB)", quantity: 1, amount: 60 },
        { description: "Backups Automáticos Diários (1 unid.)", quantity: 1, amount: 25 },
      ],
    };
  }

  const invMatch = text.match(/#?([A-Z]{2,}-\d{4}-\d+|\bINV[-#]?\d+)/i);
  const vendorMatch = text.match(/From:\s*(.+)/i);
  const customerMatch = text.match(/Bill To:\s*(.+)/i);
  const issueMatch = text.match(/Issue Date:\s*(\d{4}-\d{2}-\d{2})/i);
  const dueMatch = text.match(/Due Date:\s*(\d{4}-\d{2}-\d{2})/i);
  const subtotalMatch = text.match(/Subtotal[^\d]*([\d.,]+)/i);
  const taxMatch = text.match(/Tax[^\d]*([\d.,]+)/i);
  const totalMatch = text.match(/Total(?:\s+Due)?[^\d]*([\d.,]+)/i);
  const statusRaw = text.match(/Status:\s*(paid|pending|overdue)/i)?.[1]?.toLowerCase();

  const lineItems: InvoiceExtraction["lineItems"] = [];
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^-\s+(.+?):\s*(?:R\$|\$|€)\s*([\d.,]+)/i);
    if (m) {
      lineItems.push({ description: m[1].trim(), quantity: 1, amount: parseMoney(m[2]) });
    }
  }

  const subtotal = subtotalMatch
    ? parseMoney(subtotalMatch[1])
    : Number(lineItems.reduce((acc, i) => acc + i.amount, 0).toFixed(2));
  const tax = taxMatch ? parseMoney(taxMatch[1]) : 0;
  const total = totalMatch ? parseMoney(totalMatch[1]) : Number((subtotal + tax).toFixed(2));

  return {
    invoiceNumber: invMatch ? invMatch[1] : "INV-CUSTOM-001",
    vendor: vendorMatch ? vendorMatch[1].trim() : "Vendor",
    customer: customerMatch ? customerMatch[1].trim() : "Customer",
    issueDate: issueMatch ? issueMatch[1] : new Date().toISOString().slice(0, 10),
    dueDate: dueMatch ? dueMatch[1] : new Date().toISOString().slice(0, 10),
    currency: /R\$|BRL/i.test(text) ? "BRL" : "USD",
    subtotal,
    tax,
    total,
    status: (statusRaw as InvoiceExtraction["status"]) || "pending",
    lineItems: lineItems.length > 0 ? lineItems : [{ description: "Billed Services", quantity: 1, amount: total }],
  };
}

function parseActionItemsDemo(text: string): ActionItemsExtraction {
  if (text.trim() === EXTRACTION_SCHEMAS.action_items.sampleInput.trim()) {
    return {
      summary: "Sprint review release check covering Supabase RLS policies, OFX/CSV fixtures, and PWA offline cache manifest ahead of v1.9.",
      sentiment: "positive",
      tasks: [
        {
          title: "Finalize Supabase Row Level Security policies for shared expense splits",
          owner: "Murillo",
          dueDate: "2026-04-14",
          priority: "high",
        },
        {
          title: "Export OFX test fixtures and verify CSV encoding",
          owner: "Ana",
          dueDate: "2026-04-16",
          priority: "medium",
        },
        {
          title: "Update PWA offline cache manifest",
          owner: "Lucas",
          dueDate: "2026-04-20",
          priority: "low",
        },
      ],
      tags: ["sprint-review", "supabase-rls", "pwa", "v1.9"],
    };
  }

  if (text.trim() === TRANSLATIONS.pt.schemas.action_items.sampleInput.trim()) {
    return {
      summary: "Alinhamento de sprint para a versão v1.9 cobrindo políticas RLS no Supabase, arquivos de teste OFX/CSV e manifesto offline do PWA.",
      sentiment: "positive",
      tasks: [
        {
          title: "Finalizar políticas de Row Level Security no Supabase para divisão de gastos",
          owner: "Murillo",
          dueDate: "2026-04-14",
          priority: "high",
        },
        {
          title: "Exportar arquivos de teste OFX e conferir codificação CSV",
          owner: "Ana",
          dueDate: "2026-04-16",
          priority: "medium",
        },
        {
          title: "Atualizar manifesto de cache offline do PWA",
          owner: "Lucas",
          dueDate: "2026-04-20",
          priority: "low",
        },
      ],
      tags: ["alinhamento", "supabase-rls", "pwa", "v1.9"],
    };
  }

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^(\d+[.)]|[-*])\s+/.test(l));

  const tasks: ActionItemsExtraction["tasks"] = lines.map((line) => {
    const clean = line.replace(/^(\d+[.)]|[-*])\s+/, "");
    const date = clean.match(/(\d{4}-\d{2}-\d{2})/)?.[1] || "TBD";
    const priority: "high" | "medium" | "low" = /high|urgent|alta/i.test(clean)
      ? "high"
      : /low|baixa/i.test(clean)
      ? "low"
      : "medium";
    const owner = clean.split(/\s+/)[0]?.replace(/[^A-Za-zÀ-ÿ]/g, "") || "Team";
    return { title: clean, owner, dueDate: date, priority };
  });

  return {
    summary: text.split(/\r?\n/).find((l) => l.trim().length > 10)?.trim() || "Extracted notes summary.",
    sentiment: /urgent|blocker|critical|urgente/i.test(text)
      ? "urgent"
      : /excited|great|awesome|empolgados/i.test(text)
      ? "positive"
      : "neutral",
    tasks: tasks.length > 0 ? tasks : [{ title: text.slice(0, 90), owner: "Unassigned", dueDate: "TBD", priority: "medium" }],
    tags: ["notes", "structured-extraction"],
  };
}

export async function extractWithDemoEngine(
  schemaId: SchemaId,
  inputText: string
): Promise<ExtractionResponse> {
  const startedAt = performance.now();
  await new Promise((resolve) => setTimeout(resolve, 260));

  let data: ExtractedRecord;
  if (schemaId === "expense") {
    data = parseExpenseDemo(inputText);
  } else if (schemaId === "invoice") {
    data = parseInvoiceDemo(inputText);
  } else {
    data = parseActionItemsDemo(inputText);
  }

  return {
    data,
    latencyMs: Math.round(performance.now() - startedAt),
    mode: "demo",
    model: "demo-deterministic-parser (simulating gemini-2.5-flash schema)",
  };
}
