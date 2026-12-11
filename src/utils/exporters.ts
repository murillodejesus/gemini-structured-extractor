import type { ExtractedRecord, SchemaId } from "../schemas/extractionSchemas";

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function extractedRecordToCsv(schemaId: SchemaId, data: ExtractedRecord): string {
  if (schemaId === "expense" && "lineItems" in data && "merchant" in data) {
    const headers = ["merchant", "date", "currency", "paymentMethod", "category", "itemName", "quantity", "unitPrice", "totalAmount"];
    const rows = data.lineItems.map((item) => [
      data.merchant,
      data.date,
      data.currency,
      data.paymentMethod,
      data.category,
      item.name,
      item.quantity,
      item.unitPrice,
      data.totalAmount,
    ]);
    return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(",")).join("\n");
  }

  if (schemaId === "invoice" && "invoiceNumber" in data) {
    const headers = ["invoiceNumber", "vendor", "customer", "issueDate", "dueDate", "currency", "status", "description", "quantity", "amount", "total"];
    const rows = data.lineItems.map((item) => [
      data.invoiceNumber,
      data.vendor,
      data.customer,
      data.issueDate,
      data.dueDate,
      data.currency,
      data.status,
      item.description,
      item.quantity,
      item.amount,
      data.total,
    ]);
    return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(",")).join("\n");
  }

  if (schemaId === "action_items" && "tasks" in data) {
    const headers = ["summary", "sentiment", "taskTitle", "owner", "dueDate", "priority", "tags"];
    const rows = data.tasks.map((task) => [
      data.summary,
      data.sentiment,
      task.title,
      task.owner,
      task.dueDate,
      task.priority,
      data.tags.join("; "),
    ]);
    return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(",")).join("\n");
  }

  return "";
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
