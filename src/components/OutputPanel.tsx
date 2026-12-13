import { useState } from "react";
import { Check, Copy, Download, FileSpreadsheet, ShieldCheck, AlertTriangle } from "lucide-react";
import type {
  ActionItemsExtraction,
  ExpenseExtraction,
  ExtractedRecord,
  InvoiceExtraction,
  SchemaId,
  ValidationResult,
} from "../schemas/extractionSchemas";
import type { ExtractionResponse } from "../services/geminiClient";
import type { AppTranslations, Language } from "../i18n/translations";
import { downloadTextFile, extractedRecordToCsv } from "../utils/exporters";

interface OutputPanelProps {
  schemaId: SchemaId;
  result: ExtractionResponse | null;
  validation: ValidationResult | null;
  lang: Language;
  t: AppTranslations;
}

function formatMoney(amount: number, currency: string, lang: Language) {
  try {
    return new Intl.NumberFormat(lang === "pt" ? "pt-BR" : "en-US", {
      style: "currency",
      currency: currency.length === 3 ? currency : "USD",
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function StructuredPreview({
  schemaId,
  data,
  lang,
  t,
}: {
  schemaId: SchemaId;
  data: ExtractedRecord;
  lang: Language;
  t: AppTranslations;
}) {
  if (schemaId === "expense" && "merchant" in data) {
    const exp = data as ExpenseExtraction;
    return (
      <div className="preview-stack">
        <div className="kv-grid">
          <div className="kv-item">
            <span className="kv-label">{t.kv.merchant}</span>
            <span className="kv-value">{exp.merchant}</span>
          </div>
          <div className="kv-item">
            <span className="kv-label">{t.kv.total}</span>
            <span className="kv-value kv-accent">{formatMoney(exp.totalAmount, exp.currency, lang)}</span>
          </div>
          <div className="kv-item">
            <span className="kv-label">{t.kv.date}</span>
            <span className="kv-value mono">{exp.date}</span>
          </div>
          <div className="kv-item">
            <span className="kv-label">{t.kv.payment}</span>
            <span className="kv-value">{exp.paymentMethod}</span>
          </div>
          <div className="kv-item">
            <span className="kv-label">{t.kv.category}</span>
            <span className="tag-chip">{exp.category}</span>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t.kv.item}</th>
                <th className="num">{t.kv.qty}</th>
                <th className="num">{t.kv.unitPrice}</th>
                <th className="num">{t.kv.subtotal}</th>
              </tr>
            </thead>
            <tbody>
              {exp.lineItems.map((item, idx) => (
                <tr key={`${item.name}-${idx}`}>
                  <td>{item.name}</td>
                  <td className="num mono">{item.quantity}</td>
                  <td className="num mono">{formatMoney(item.unitPrice, exp.currency, lang)}</td>
                  <td className="num mono">{formatMoney(item.quantity * item.unitPrice, exp.currency, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (schemaId === "invoice" && "invoiceNumber" in data) {
    const inv = data as InvoiceExtraction;
    return (
      <div className="preview-stack">
        <div className="kv-grid">
          <div className="kv-item">
            <span className="kv-label">{t.kv.invoiceNumber}</span>
            <span className="kv-value mono">{inv.invoiceNumber}</span>
          </div>
          <div className="kv-item">
            <span className="kv-label">{t.kv.status}</span>
            <span className={`status-pill status-${inv.status}`}>{inv.status}</span>
          </div>
          <div className="kv-item">
            <span className="kv-label">{t.kv.vendor}</span>
            <span className="kv-value">{inv.vendor}</span>
          </div>
          <div className="kv-item">
            <span className="kv-label">{t.kv.customer}</span>
            <span className="kv-value">{inv.customer}</span>
          </div>
          <div className="kv-item">
            <span className="kv-label">{t.kv.issueDue}</span>
            <span className="kv-value mono">{inv.issueDate} → {inv.dueDate}</span>
          </div>
          <div className="kv-item">
            <span className="kv-label">{t.kv.total}</span>
            <span className="kv-value kv-accent">{formatMoney(inv.total, inv.currency, lang)}</span>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t.kv.description}</th>
                <th className="num">{t.kv.qty}</th>
                <th className="num">{t.kv.amount}</th>
              </tr>
            </thead>
            <tbody>
              {inv.lineItems.map((item, idx) => (
                <tr key={`${item.description}-${idx}`}>
                  <td>{item.description}</td>
                  <td className="num mono">{item.quantity}</td>
                  <td className="num mono">{formatMoney(item.amount, inv.currency, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="totals-bar">
          <span>{t.kv.subtotal}: <strong className="mono">{formatMoney(inv.subtotal, inv.currency, lang)}</strong></span>
          <span>{t.kv.tax}: <strong className="mono">{formatMoney(inv.tax, inv.currency, lang)}</strong></span>
          <span>{t.kv.total}: <strong className="mono kv-accent">{formatMoney(inv.total, inv.currency, lang)}</strong></span>
        </div>
      </div>
    );
  }

  const notes = data as ActionItemsExtraction;
  return (
    <div className="preview-stack">
      <div className="summary-box">
        <div className="summary-header">
          <span className="kv-label">{t.kv.summary}</span>
          <span className={`status-pill status-${notes.sentiment}`}>{notes.sentiment}</span>
        </div>
        <p className="summary-text">{notes.summary}</p>
        <div className="tag-row">
          {notes.tags.map((tag) => (
            <span key={tag} className="tag-chip">#{tag}</span>
          ))}
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>{t.kv.actionItem}</th>
              <th>{t.kv.owner}</th>
              <th>{t.kv.dueDate}</th>
              <th>{t.kv.priority}</th>
            </tr>
          </thead>
          <tbody>
            {notes.tasks.map((task, idx) => (
              <tr key={`${task.title}-${idx}`}>
                <td>{task.title}</td>
                <td>{task.owner}</td>
                <td className="mono">{task.dueDate}</td>
                <td>
                  <span className={`priority-pill priority-${task.priority}`}>{task.priority}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function OutputPanel({ schemaId, result, validation, lang, t }: OutputPanelProps) {
  const [viewMode, setViewMode] = useState<"structured" | "json">("structured");
  const [copied, setCopied] = useState(false);

  if (!result) {
    return (
      <div className="empty-state">
        <p className="empty-title">{t.emptyTitle}</p>
        <p className="empty-desc">
          {t.emptyDescPrefix} <strong>{t.emptyDescAction}</strong>.
        </p>
      </div>
    );
  }

  const formattedJson = JSON.stringify(result.data, null, 2);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(formattedJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadJson = () => {
    downloadTextFile(`extraction-${schemaId}.json`, formattedJson, "application/json");
  };

  const handleDownloadCsv = () => {
    const csv = extractedRecordToCsv(schemaId, result.data);
    downloadTextFile(`extraction-${schemaId}.csv`, csv, "text/csv;charset=utf-8");
  };

  return (
    <div className="output-container">
      <div className="output-meta-bar">
        <div className="meta-left">
          {validation?.valid ? (
            <span className="validation-badge valid">
              <ShieldCheck size={14} /> {t.schemaValid}
            </span>
          ) : (
            <span className="validation-badge invalid">
              <AlertTriangle size={14} /> {validation?.errors.length || 0} {t.validationIssues}
            </span>
          )}
          <span className="meta-chip mono">{result.latencyMs}ms</span>
          <span className="meta-chip">
            {result.mode === "live" ? `${t.liveModePrefix} • ${result.model}` : t.demoModeTag}
          </span>
        </div>

        <div className="view-toggle" role="tablist" aria-label="Output format">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "structured"}
            className={viewMode === "structured" ? "active" : ""}
            onClick={() => setViewMode("structured")}
          >
            {t.viewStructured}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "json"}
            className={viewMode === "json" ? "active" : ""}
            onClick={() => setViewMode("json")}
          >
            {t.viewRawJson}
          </button>
        </div>
      </div>

      {validation && !validation.valid && (
        <div className="error-list" role="alert">
          {validation.errors.map((err, i) => (
            <p key={i}>• {err}</p>
          ))}
        </div>
      )}

      {viewMode === "structured" ? (
        <StructuredPreview schemaId={schemaId} data={result.data} lang={lang} t={t} />
      ) : (
        <pre className="code-block">
          <code>{formattedJson}</code>
        </pre>
      )}

      <div className="export-bar">
        <button type="button" className="btn-secondary" onClick={handleCopy} id="copy-json-btn">
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? t.copiedJson : t.copyJson}
        </button>
        <button type="button" className="btn-secondary" onClick={handleDownloadJson} id="download-json-btn">
          <Download size={14} />
          {t.exportJson}
        </button>
        <button type="button" className="btn-secondary" onClick={handleDownloadCsv} id="download-csv-btn">
          <FileSpreadsheet size={14} />
          {t.exportCsv}
        </button>
      </div>
    </div>
  );
}
