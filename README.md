<details>
<summary>🇧🇷 <strong>Ler este README em Português (PT-BR)</strong> — clique para expandir</summary>

<br />

## Gemini Structured Extractor

Aplicação interativa em **React + TypeScript + Vite** demonstrando como integrar a **Google Gemini API** (`responseMimeType: "application/json"` + `responseSchema`) em sites e apps para transformar textos não estruturados em JSON e CSV tipados e validados por schema.

🌐 **Demo ao vivo (em Português):** https://murillodejesus.github.io/gemini-structured-extractor/?lang=pt

> **Sobre o uso de IA:** este projeto é escrito com código autoral em TypeScript/React para demonstrar **integração de APIs de IA como funcionalidade de produto** (extração estruturada de dados de notas fiscais, faturas e áudios) — não geração automática de código.

### ✨ Funcionalidades

- **Interface bilíngue (EN / PT-BR):** alterne o idioma em 1 clique no topo da aplicação.
- **3 Schemas Tipados de Extração** (`Nota / Despesa`, `Fatura / Cobrança`, `Áudio / Tarefas`) com interfaces TypeScript estritas e contratos `responseSchema` compatíveis com a Gemini API.
- **Modo Demo sem configuração:** roda localmente no navegador com exemplos reais em português e inglês para qualquer pessoa testar na hora sem precisar de chave de API.
- **Modo Gemini API ao Vivo (BYOK — Traga Sua Própria Chave):** cole sua própria chave da Gemini API (mantida apenas na memória do navegador, nunca salva ou enviada para servidores intermediários) para chamar diretamente `generativelanguage.googleapis.com` com `gemini-2.5-flash` ou `gemini-2.0-flash`.
- **Validação de Schema em Tempo de Execução:** valida o JSON retornado contra o contrato esperado antes de exibir na interface.
- **Inspetor de Contrato da API:** visualize o `responseSchema` exato e o payload REST enviado para a Gemini API.
- **Exportação em 1 Clique:** copie o JSON formatado, baixe `.json` ou exporte `.csv` compatível com RFC 4180.
- **Hospedagem 100% Estática no GitHub Pages:** custo zero de backend, com CI automatizado (`tsc --noEmit` + `vitest`) e deploy via GitHub Actions.

### 🏗️ Arquitetura

```mermaid
flowchart LR
    A["Texto Não Estruturado<br/>(Nota / Fatura / Áudio / .txt / .csv)"] --> B["Preset de Schema<br/>(TypeScript + JSON responseSchema)"]
    B --> C{"Modo de Execução"}
    C -->|"Modo Demo"| D["Parser Local Determinístico"]
    C -->|"Modo Ao Vivo (BYOK)"| E["Gemini REST API<br/>(responseMimeType: application/json)"]
    D --> F["Validador em Runtime<br/>validateExtractedData()"]
    E --> F
    F --> G["Tabela Estruturada na UI<br/>+ JSON Bruto + Exportar .json / .csv"]
```

### 🚀 Rodando localmente

```bash
git clone https://github.com/murillodejesus/gemini-structured-extractor.git
cd gemini-structured-extractor
npm install
npm run dev
```

Executar testes e build de produção:

```bash
npm test
npm run build
```

---

</details>

# Gemini Structured Extractor

Interactive **React + TypeScript + Vite** workbench demonstrating how to integrate the **Google Gemini API** (`responseMimeType: "application/json"` + `responseSchema`) into web applications to transform messy unstructured text into strictly typed, schema-validated JSON and CSV.

🌐 **Live Demo (GitHub Pages):** https://murillodejesus.github.io/gemini-structured-extractor/ (EN & PT-BR toggle in the header, or direct PT-BR link via `?lang=pt`)

> **About AI usage:** This project is handcrafted TypeScript/React code that demonstrates **AI API integration as a product feature** (structured data extraction from receipts, invoices, and transcripts) — not AI code generation.

---

## ✨ Features

- **Bilingual UI (EN / PT-BR):** Switch between English and Portuguese in 1 click directly in the header.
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
