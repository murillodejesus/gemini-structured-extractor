# Gemini Structured Extractor

Interactive **React + TypeScript + Vite** workbench demonstrating how to integrate the **Google Gemini API** (`responseMimeType: "application/json"` + `responseSchema`) into web applications to transform messy unstructured text into strictly typed, schema-validated JSON and CSV.

🌐 **Live Demo (GitHub Pages):** https://murillodejesus.github.io/gemini-structured-extractor/

> **About AI usage:** This project is handcrafted TypeScript/React code that demonstrates **AI API integration as a product feature** (structured data extraction from receipts, invoices, and transcripts) — not AI code generation.

---

## ✨ Features

- **3 Typed Extraction Schemas** (`Receipt / Expense`, `Invoice / Billing`, `Voice Note / Tasks`) with strict TypeScript interfaces and OpenAPI-compatible Gemini `responseSchema` contracts.
- **Zero-Setup Demo Mode:** Runs locally in the browser with realistic Brazilian & English fixtures (and parses custom pasted text) so anyone can test immediately without an API key.
- **Live Gemini API Mode (BYOK — Bring Your Own Key):** Paste your own Gemini API key (kept strictly in browser memory — never persisted or proxied through any backend) to call `generativelanguage.googleapis.com` directly with `gemini-2.5-flash` or `gemini-2.0-flash`.
- **Runtime Schema Validation:** Validates returned JSON payloads against the expected TypeScript contract before rendering.
- **API Contract Inspector:** View the exact `responseSchema` and REST request payload sent to Gemini.
- **One-Click Exports:** Copy formatted JSON, download `.json`, or export flattened RFC-4180 `.csv`.
- **100% Static Hosting on GitHub Pages:** Zero backend costs, automated CI (`tsc --noEmit` + `vitest`) and deploy via GitHub Actions.

---

## 🏗️ Architecture

```mermaid
flowchart LR
    A["Unstructured Text<br/>(Receipt / Invoice / Transcript / .txt / .csv)"] --> B["Schema Preset<br/>(TypeScript + JSON responseSchema)"]
    B --> C{"Execution Mode"}
    C -->|"Demo Mode"| D["Deterministic Local Parser"]
    C -->|"Live Mode (BYOK)"| E["Gemini REST API<br/>(responseMimeType: application/json)"]
    D --> F["Runtime Validator<br/>validateExtractedData()"]
    E --> F
    F --> G["Structured UI Table<br/>+ Raw JSON + .json / .csv Export"]
```

---

## 🛠️ Tech Stack

- **Frontend:** React 18, TypeScript 5 (strict mode), Vite 6, Vanilla CSS
- **AI Integration:** Google Gemini REST API (`generateContent` with `responseSchema`)
- **Testing & CI:** Vitest, TypeScript compiler check (`tsc --noEmit`), GitHub Actions → GitHub Pages

---

## 🚀 Running Locally

```bash
git clone https://github.com/murillodejesus/gemini-structured-extractor.git
cd gemini-structured-extractor
npm install
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
```

---

## 📄 License

MIT — built by [Murillo de Jesus](https://github.com/murillodejesus).
