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
import { TRANSLATIONS, type Language } from "./i18n/translations";
import { OutputPanel } from "./components/OutputPanel";
import { SchemaInspector } from "./components/SchemaInspector";

type RightTab = "output" | "schema" | "payload";

function getInitialLanguage(): Language {
  if (typeof window !== "undefined") {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param === "pt" || param === "pt-br") return "pt";
    if (param === "en") return "en";
  }
  return "en";
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [schemaId, setSchemaId] = useState<SchemaId>("expense");
  const [inputText, setInputText] = useState<string>(
    () => TRANSLATIONS[getInitialLanguage()].schemas.expense.sampleInput
  );
  const [mode, setMode] = useState<"demo" | "live">("demo");
  const [apiKey, setApiKey] = useState<string>("");
  const [model, setModel] = useState<GeminiModelId>("gemini-2.5-flash");
  const [rightTab, setRightTab] = useState<RightTab>("output");

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExtractionResponse | null>(null);
  const [validation, setValidation] = useState<ValidationResult | null>(null);

  const t = TRANSLATIONS[lang];
  const activeSchemaCopy = t.schemas[schemaId];

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  }, [lang]);

  // Run initial demo extraction once on first load so visitors immediately see structured output
  useEffect(() => {
    let cancelled = false;
    const initialSample = TRANSLATIONS[getInitialLanguage()].schemas.expense.sampleInput;
    extractWithDemoEngine("expense", initialSample).then((res) => {
      if (!cancelled) {
        setResult(res);
        setValidation(validateExtractedData("expense", res.data));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLanguageChange = (nextLang: Language) => {
    if (nextLang === lang) return;
    const prevSample = TRANSLATIONS[lang].schemas[schemaId].sampleInput.trim();
    const isUsingUnmodifiedSample = inputText.trim() === prevSample;
    const nextSample = TRANSLATIONS[nextLang].schemas[schemaId].sampleInput;

    setLang(nextLang);
    if (isUsingUnmodifiedSample) {
      setInputText(nextSample);
      if (mode === "demo") {
        extractWithDemoEngine(schemaId, nextSample).then((res) => {
          setResult(res);
          setValidation(validateExtractedData(schemaId, res.data));
        });
      }
    }
  };

  const handleSchemaChange = (nextId: SchemaId) => {
    setSchemaId(nextId);
    setInputText(TRANSLATIONS[lang].schemas[nextId].sampleInput);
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
      setError(t.emptyInputError);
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
      setError(err instanceof Error ? err.message : t.extractionFailedError);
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
              {t.subtitlePrefix} <code>responseSchema</code> {t.subtitleSuffix}
            </p>
          </div>
        </div>

        <nav className="header-links" aria-label="Project links">
          <div className="lang-toggle" role="group" aria-label="Language switch">
            <button
              type="button"
              id="lang-en-btn"
              className={lang === "en" ? "active" : ""}
              onClick={() => handleLanguageChange("en")}
            >
              EN
            </button>
            <button
              type="button"
              id="lang-pt-btn"
              className={lang === "pt" ? "active" : ""}
              onClick={() => handleLanguageChange("pt")}
            >
              PT-BR
            </button>
          </div>
          <a
            href="https://github.com/murillodejesus/gemini-structured-extractor"
            target="_blank"
            rel="noreferrer"
            className="header-link"
          >
            <Github size={15} />
            {t.sourceCode}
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
            <h2>{t.step1Title}</h2>
            <span className="helper-note">{t.aiDemoBadge}</span>
          </div>

          <div className="schema-selector" role="group" aria-label="Choose extraction schema">
            {(Object.keys(EXTRACTION_SCHEMAS) as SchemaId[]).map((id) => {
              const localized = t.schemas[id];
              return (
                <button
                  key={id}
                  id={`schema-btn-${id}`}
                  type="button"
                  className={`schema-tab ${schemaId === id ? "active" : ""}`}
                  onClick={() => handleSchemaChange(id)}
                >
                  <span className="schema-tab-title">{localized.label}</span>
                  <span className="schema-tab-sample">{localized.sampleLabel}</span>
                </button>
              );
            })}
          </div>

          <p className="schema-description">{activeSchemaCopy.shortDescription}</p>

          <div className="input-toolbar">
            <label htmlFor="raw-input" className="field-label">
              {t.unstructuredText}
            </label>
            <div className="input-actions">
              <label className="btn-ghost" htmlFor="file-upload">
                <Upload size={13} />
                {t.loadFile}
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
                onClick={() => setInputText(activeSchemaCopy.sampleInput)}
              >
                <RotateCcw size={13} />
                {t.resetSample}
              </button>
            </div>
          </div>

          <textarea
            id="raw-input"
            className="raw-textarea"
            rows={11}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={t.inputPlaceholder}
          />

          <div className="mode-panel">
            <div className="mode-header">
              <span className="field-label">{t.executionMode}</span>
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
                  {t.demoModeBtn}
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
                  {t.liveModeBtn}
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
                      placeholder={t.apiKeyPlaceholder}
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
                  {t.livePrivacyPrefix} <code>generativelanguage.googleapis.com</code>
                  {t.livePrivacySuffix}
                </p>
              </div>
            ) : (
              <p className="privacy-note">
                {t.demoPrivacyPrefix} <code>responseSchema</code> {t.demoPrivacyMid}{" "}
                <strong>{t.demoPrivacyStrong}</strong> {t.demoPrivacySuffix}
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
            {isRunning ? t.runningExtraction : t.runExtraction}
          </button>
        </section>

        <section className="panel" aria-label="Extraction output and schema inspector">
          <div className="panel-header">
            <h2>{t.step2Title}</h2>
            <div className="right-tabs" role="tablist" aria-label="Inspector tabs">
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === "output"}
                className={rightTab === "output" ? "active" : ""}
                onClick={() => setRightTab("output")}
              >
                {t.tabResult}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === "schema"}
                className={rightTab === "schema" ? "active" : ""}
                onClick={() => setRightTab("schema")}
              >
                {t.tabSchema}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === "payload"}
                className={rightTab === "payload" ? "active" : ""}
                onClick={() => setRightTab("payload")}
              >
                {t.tabPayload}
              </button>
            </div>
          </div>

          {rightTab === "output" ? (
            <OutputPanel
              schemaId={schemaId}
              result={result}
              validation={validation}
              lang={lang}
              t={t}
            />
          ) : (
            <SchemaInspector
              schemaId={schemaId}
              inputText={inputText}
              view={rightTab}
              t={t}
            />
          )}
        </section>
      </main>

      <footer className="app-footer">
        <p>
          {t.footerBeforeName} <strong>Murillo de Jesus</strong> {t.footerAfterName}
        </p>
      </footer>
    </div>
  );
}
