import { useEffect, useState } from "react";
import {
  Braces,
  KeyRound,
  Play,
  RotateCcw,
  Sparkles,
  Upload,
  Github,
  Code2,
} from "lucide-react";
import {
  EXTRACTION_SCHEMAS,
  validateExtractedData,
  type SchemaId,
  type ValidationResult,
} from "./schemas/extractionSchemas";
import {
  extractWithGeminiApi,
  type ExtractionResponse,
  type GeminiModelId,
} from "./services/geminiClient";
import { extractWithDemoEngine } from "./services/demoExtractor";
import { OutputPanel } from "./components/OutputPanel";
import { SchemaInspector } from "./components/SchemaInspector";

type RightTab = "output" | "schema" | "payload";

export default function App() {
  const [schemaId, setSchemaId] = useState<SchemaId>("expense");
  const [inputText, setInputText] = useState<string>(EXTRACTION_SCHEMAS.expense.sampleInput);
  const [mode, setMode] = useState<"demo" | "live">("demo");
  const [apiKey, setApiKey] = useState<string>("");
  const [model, setModel] = useState<GeminiModelId>("gemini-2.5-flash");
  const [rightTab, setRightTab] = useState<RightTab>("output");

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExtractionResponse | null>(null);
  const [validation, setValidation] = useState<ValidationResult | null>(null);

  const activeSchema = EXTRACTION_SCHEMAS[schemaId];

  // Run initial demo extraction once on first load so visitors immediately see structured output
  useEffect(() => {
    let cancelled = false;
    extractWithDemoEngine("expense", EXTRACTION_SCHEMAS.expense.sampleInput).then((res) => {
      if (!cancelled) {
        setResult(res);
        setValidation(validateExtractedData("expense", res.data));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSchemaChange = (nextId: SchemaId) => {
    setSchemaId(nextId);
    setInputText(EXTRACTION_SCHEMAS[nextId].sampleInput);
    setError(null);
    setResult(null);
    setValidation(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setInputText(text.slice(0, 12000));
    e.target.value = "";
  };

  const handleRunExtraction = async () => {
    if (!inputText.trim()) {
      setError("Please enter or upload some unstructured text to extract.");
      return;
    }

    setIsRunning(true);
    setError(null);
    setRightTab("output");

    try {
      const response =
        mode === "live"
          ? await extractWithGeminiApi({
              apiKey,
              model,
              schemaId,
              inputText,
            })
          : await extractWithDemoEngine(schemaId, inputText);

      setResult(response);
      setValidation(validateExtractedData(schemaId, response.data));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Extraction failed.");
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="header-brand">
          <div className="brand-mark" aria-hidden="true">
            <Braces size={18} />
          </div>
          <div>
            <h1>Gemini Structured Extractor</h1>
            <p className="header-subtitle">
              Type-safe structured data extraction via Gemini API <code>responseSchema</code> — built with React &amp; TypeScript.
            </p>
          </div>
        </div>

        <nav className="header-links" aria-label="Project links">
          <a
            href="https://github.com/murillodejesus/gemini-structured-extractor"
            target="_blank"
            rel="noreferrer"
            className="header-link"
          >
            <Github size={15} />
            Source Code
          </a>
          <a
            href="https://github.com/murillodejesus"
            target="_blank"
            rel="noreferrer"
            className="header-link"
          >
            <Code2 size={15} />
            @murillodejesus
          </a>
        </nav>
      </header>

      <main className="workbench">
        <section className="panel" aria-label="Extraction input and configuration">
          <div className="panel-header">
            <h2>1. Schema &amp; Unstructured Input</h2>
            <span className="helper-note">AI API Integration Demo</span>
          </div>

          <div className="schema-selector" role="group" aria-label="Choose extraction schema">
            {(Object.keys(EXTRACTION_SCHEMAS) as SchemaId[]).map((id) => {
              const preset = EXTRACTION_SCHEMAS[id];
              return (
                <button
                  key={id}
                  id={`schema-btn-${id}`}
                  type="button"
                  className={`schema-tab ${schemaId === id ? "active" : ""}`}
                  onClick={() => handleSchemaChange(id)}
                >
                  <span className="schema-tab-title">{preset.label}</span>
                  <span className="schema-tab-sample">{preset.sampleLabel}</span>
                </button>
              );
            })}
          </div>

          <p className="schema-description">{activeSchema.shortDescription}</p>

          <div className="input-toolbar">
            <label htmlFor="raw-input" className="field-label">
              Unstructured Text
            </label>
            <div className="input-actions">
              <label className="btn-ghost" htmlFor="file-upload">
                <Upload size={13} />
                Load .txt / .csv
                <input
                  id="file-upload"
                  type="file"
                  accept=".txt,.csv,.md,.log"
                  onChange={handleFileUpload}
                  hidden
                />
              </label>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setInputText(activeSchema.sampleInput)}
              >
                <RotateCcw size={13} />
                Reset sample
              </button>
            </div>
          </div>

          <textarea
            id="raw-input"
            className="raw-textarea"
            rows={11}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste a receipt, invoice email, CSV snippet, or voice note transcript..."
          />

          <div className="mode-panel">
            <div className="mode-header">
              <span className="field-label">Execution Mode</span>
              <div className="mode-switch" role="group" aria-label="Execution mode">
                <button
                  type="button"
                  id="mode-demo-btn"
                  className={mode === "demo" ? "active" : ""}
                  onClick={() => {
                    setMode("demo");
                    setError(null);
                  }}
                >
                  Demo Mode (No Key)
                </button>
                <button
                  type="button"
                  id="mode-live-btn"
                  className={mode === "live" ? "active" : ""}
                  onClick={() => {
                    setMode("live");
                    setError(null);
                  }}
                >
                  Live Gemini API (BYOK)
                </button>
              </div>
            </div>

            {mode === "live" ? (
              <div className="byok-fields">
                <div className="byok-row">
                  <div className="input-icon-wrap">
                    <KeyRound size={14} className="input-icon" />
                    <input
                      id="gemini-api-key"
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="AIza... (kept in browser memory only)"
                      autoComplete="off"
                    />
                  </div>
                  <select
                    id="gemini-model-select"
                    value={model}
                    onChange={(e) => setModel(e.target.value as GeminiModelId)}
                    aria-label="Gemini model"
                  >
                    <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                    <option value="gemini-2.0-flash">gemini-2.0-flash</option>
                  </select>
                </div>
                <p className="privacy-note">
                  Your API key stays strictly in local React state and talks directly to <code>generativelanguage.googleapis.com</code>. Nothing is logged or stored.
                </p>
              </div>
            ) : (
              <p className="privacy-note">
                Running local deterministic parser simulating the exact Gemini <code>responseSchema</code> contract. Switch to <strong>Live Gemini API</strong> anytime to call Google&apos;s endpoint directly.
              </p>
            )}
          </div>

          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}

          <button
            type="button"
            id="run-extraction-btn"
            className="btn-primary"
            onClick={handleRunExtraction}
            disabled={isRunning}
          >
            {isRunning ? <Sparkles size={16} className="spin" /> : <Play size={16} />}
            {isRunning ? "Extracting structured data..." : "Run Extraction"}
          </button>
        </section>

        <section className="panel" aria-label="Extraction output and schema inspector">
          <div className="panel-header">
            <h2>2. Validated Output &amp; API Contract</h2>
            <div className="right-tabs" role="tablist" aria-label="Inspector tabs">
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === "output"}
                className={rightTab === "output" ? "active" : ""}
                onClick={() => setRightTab("output")}
              >
                Result
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === "schema"}
                className={rightTab === "schema" ? "active" : ""}
                onClick={() => setRightTab("schema")}
              >
                JSON Schema
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === "payload"}
                className={rightTab === "payload" ? "active" : ""}
                onClick={() => setRightTab("payload")}
              >
                REST Payload
              </button>
            </div>
          </div>

          {rightTab === "output" ? (
            <OutputPanel schemaId={schemaId} result={result} validation={validation} />
          ) : (
            <SchemaInspector schemaId={schemaId} inputText={inputText} view={rightTab} />
          )}
        </section>
      </main>

      <footer className="app-footer">
        <p>
          Handcrafted by <strong>Murillo de Jesus</strong> — demonstrating real-world AI API integration in web apps (structured data extraction, not AI code generation).
        </p>
      </footer>
    </div>
  );
}
