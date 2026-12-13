import type { SchemaId } from "../schemas/extractionSchemas";

export type Language = "en" | "pt";

export interface SchemaLocaleText {
  label: string;
  shortDescription: string;
  sampleLabel: string;
  sampleInput: string;
}

export interface AppTranslations {
  subtitlePrefix: string;
  subtitleSuffix: string;
  sourceCode: string;
  step1Title: string;
  aiDemoBadge: string;
  unstructuredText: string;
  loadFile: string;
  resetSample: string;
  inputPlaceholder: string;
  executionMode: string;
  demoModeBtn: string;
  liveModeBtn: string;
  apiKeyPlaceholder: string;
  livePrivacyPrefix: string;
  livePrivacySuffix: string;
  demoPrivacyPrefix: string;
  demoPrivacyMid: string;
  demoPrivacyStrong: string;
  demoPrivacySuffix: string;
  runExtraction: string;
  runningExtraction: string;
  emptyInputError: string;
  extractionFailedError: string;
  step2Title: string;
  tabResult: string;
  tabSchema: string;
  tabPayload: string;
  emptyTitle: string;
  emptyDescPrefix: string;
  emptyDescAction: string;
  schemaValid: string;
  validationIssues: string;
  demoModeTag: string;
  liveModePrefix: string;
  viewStructured: string;
  viewRawJson: string;
  copyJson: string;
  copiedJson: string;
  exportJson: string;
  exportCsv: string;
  inspectorSchemaNote: string;
  inspectorPayloadNote: string;
  footerBeforeName: string;
  footerAfterName: string;
  kv: {
    merchant: string;
    total: string;
    date: string;
    payment: string;
    category: string;
    item: string;
    qty: string;
    unitPrice: string;
    subtotal: string;
    invoiceNumber: string;
    status: string;
    vendor: string;
    customer: string;
    issueDue: string;
    description: string;
    amount: string;
    tax: string;
    summary: string;
    actionItem: string;
    owner: string;
    dueDate: string;
    priority: string;
  };
  schemas: Record<SchemaId, SchemaLocaleText>;
}

export const TRANSLATIONS: Record<Language, AppTranslations> = {
  en: {
    subtitlePrefix: "Type-safe structured data extraction via Gemini API",
    subtitleSuffix: "— built with React & TypeScript.",
    sourceCode: "Source Code",
    step1Title: "1. Schema & Unstructured Input",
    aiDemoBadge: "AI API Integration Demo",
    unstructuredText: "Unstructured Text",
    loadFile: "Load .txt / .csv",
    resetSample: "Reset sample",
    inputPlaceholder:
      "Paste a receipt, invoice email, CSV snippet, or voice note transcript...",
    executionMode: "Execution Mode",
    demoModeBtn: "Demo Mode (No Key)",
    liveModeBtn: "Live Gemini API (BYOK)",
    apiKeyPlaceholder: "AIza... (kept in browser memory only)",
    livePrivacyPrefix:
      "Your API key stays strictly in local React state and talks directly to",
    livePrivacySuffix: ". Nothing is logged or stored.",
    demoPrivacyPrefix:
      "Running local deterministic parser simulating the exact Gemini",
    demoPrivacyMid: "contract. Switch to",
    demoPrivacyStrong: "Live Gemini API",
    demoPrivacySuffix: "anytime to call Google's endpoint directly.",
    runExtraction: "Run Extraction",
    runningExtraction: "Extracting structured data...",
    emptyInputError: "Please enter or upload some unstructured text to extract.",
    extractionFailedError: "Extraction failed.",
    step2Title: "2. Validated Output & API Contract",
    tabResult: "Result",
    tabSchema: "JSON Schema",
    tabPayload: "REST Payload",
    emptyTitle: "No extraction run yet",
    emptyDescPrefix:
      "Select a schema preset, keep the sample or paste your own unstructured text, and click",
    emptyDescAction: "Run Extraction",
    schemaValid: "Schema Valid",
    validationIssues: "Validation Issues",
    demoModeTag: "Demo Mode",
    liveModePrefix: "Live",
    viewStructured: "Structured",
    viewRawJson: "Raw JSON",
    copyJson: "Copy JSON",
    copiedJson: "Copied JSON",
    exportJson: "Export .json",
    exportCsv: "Export .csv",
    inspectorSchemaNote:
      "Exact OpenAPI-compatible responseSchema enforced by Gemini Structured Outputs:",
    inspectorPayloadNote:
      "Exact REST payload sent to POST /v1beta/models/{model}:generateContent:",
    footerBeforeName: "Handcrafted by",
    footerAfterName:
      "— demonstrating real-world AI API integration in web apps (structured data extraction, not AI code generation).",
    kv: {
      merchant: "Merchant",
      total: "Total",
      date: "Date",
      payment: "Payment",
      category: "Category",
      item: "Item",
      qty: "Qty",
      unitPrice: "Unit Price",
      subtotal: "Subtotal",
      invoiceNumber: "Invoice #",
      status: "Status",
      vendor: "Vendor",
      customer: "Customer",
      issueDue: "Issue / Due",
      description: "Description",
      amount: "Amount",
      tax: "Tax",
      summary: "Summary",
      actionItem: "Action Item",
      owner: "Owner",
      dueDate: "Due Date",
      priority: "Priority",
    },
    schemas: {
      expense: {
        label: "Receipt / Expense",
        shortDescription:
          "Extract merchant, totals, payment method, category, and line items from receipts or SMS alerts.",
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
      },
      invoice: {
        label: "Invoice / Billing",
        shortDescription:
          "Normalize vendor invoices, due dates, tax totals, and billable items into strict JSON.",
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
      },
      action_items: {
        label: "Voice Note / Tasks",
        shortDescription:
          "Turn raw voice transcripts or meeting notes into prioritized, assignable tasks.",
        sampleLabel: "Product Sync Transcript",
        sampleInput: `Voice memo — Sprint Review (2026-04-10):
Hey team, quick recap from today's release check.
1) Murillo needs to finalize the Supabase Row Level Security policies for shared expense splits by 2026-04-14 — high priority before production rollout.
2) Ana will export the OFX test fixtures and verify CSV encoding by 2026-04-16 (medium priority).
3) Lucas can update the PWA offline cache manifest next week by 2026-04-20 (low priority).
Overall everyone is excited about v1.9 launch!`,
      },
    },
  },

  pt: {
    subtitlePrefix: "Extração estruturada e tipada via Gemini API",
    subtitleSuffix: "— desenvolvido com React & TypeScript.",
    sourceCode: "Código-fonte",
    step1Title: "1. Schema & Texto Não Estruturado",
    aiDemoBadge: "Demo de Integração de API de IA",
    unstructuredText: "Texto Não Estruturado",
    loadFile: "Carregar .txt / .csv",
    resetSample: "Restaurar exemplo",
    inputPlaceholder:
      "Cole uma nota fiscal, e-mail de fatura, trecho CSV ou transcrição de áudio...",
    executionMode: "Modo de Execução",
    demoModeBtn: "Modo Demo (Sem Chave)",
    liveModeBtn: "Gemini API ao Vivo (BYOK)",
    apiKeyPlaceholder: "AIza... (mantida apenas na memória do navegador)",
    livePrivacyPrefix:
      "Sua chave fica apenas no estado local do React e conversa direto com",
    livePrivacySuffix: ". Nada é salvo ou registrado.",
    demoPrivacyPrefix:
      "Executando parser local determinístico que simula o contrato exato de",
    demoPrivacyMid: "da Gemini API. Mude para",
    demoPrivacyStrong: "Gemini API ao Vivo",
    demoPrivacySuffix:
      "a qualquer momento para chamar o endpoint do Google diretamente.",
    runExtraction: "Executar Extração",
    runningExtraction: "Extraindo dados estruturados...",
    emptyInputError:
      "Digite ou carregue algum texto não estruturado para extrair.",
    extractionFailedError: "Falha ao executar a extração.",
    step2Title: "2. Saída Validada & Contrato da API",
    tabResult: "Resultado",
    tabSchema: "JSON Schema",
    tabPayload: "Payload REST",
    emptyTitle: "Nenhuma extração executada ainda",
    emptyDescPrefix:
      "Escolha um schema, mantenha o exemplo ou cole seu próprio texto não estruturado e clique em",
    emptyDescAction: "Executar Extração",
    schemaValid: "Schema Válido",
    validationIssues: "Erros de Validação",
    demoModeTag: "Modo Demo",
    liveModePrefix: "Ao Vivo",
    viewStructured: "Estruturado",
    viewRawJson: "JSON Bruto",
    copyJson: "Copiar JSON",
    copiedJson: "JSON Copiado",
    exportJson: "Exportar .json",
    exportCsv: "Exportar .csv",
    inspectorSchemaNote:
      "Contrato responseSchema compatível com OpenAPI aplicado pelo Gemini Structured Outputs:",
    inspectorPayloadNote:
      "Payload REST exato enviado para POST /v1beta/models/{model}:generateContent:",
    footerBeforeName: "Desenvolvido com código autoral por",
    footerAfterName:
      "— demonstrando integração real de APIs de IA em apps web (extração estruturada de dados, não geração de código).",
    kv: {
      merchant: "Estabelecimento",
      total: "Total",
      date: "Data",
      payment: "Pagamento",
      category: "Categoria",
      item: "Item",
      qty: "Qtd",
      unitPrice: "Valor Unit.",
      subtotal: "Subtotal",
      invoiceNumber: "Fatura #",
      status: "Status",
      vendor: "Fornecedor",
      customer: "Cliente",
      issueDue: "Emissão / Venc.",
      description: "Descrição",
      amount: "Valor",
      tax: "Imposto",
      summary: "Resumo",
      actionItem: "Tarefa",
      owner: "Responsável",
      dueDate: "Prazo",
      priority: "Prioridade",
    },
    schemas: {
      expense: {
        label: "Nota / Despesa",
        shortDescription:
          "Extrai estabelecimento, totais, forma de pagamento, categoria e itens de notas fiscais ou alertas.",
        sampleLabel: "Cupom Fiscal NFC-e",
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
      },
      invoice: {
        label: "Fatura / Cobrança",
        shortDescription:
          "Normaliza faturas de fornecedores, vencimentos, impostos e itens cobrados em JSON estrito.",
        sampleLabel: "Fatura de Infraestrutura Cloud",
        sampleInput: `FATURA #INV-2026-0842
From: Northstar Cloud Services Ltda.
Bill To: Murillo Studio Digital
Issue Date: 2026-04-01
Due Date: 2026-04-15
Status: Pending

Serviços:
- Cluster PostgreSQL Gerenciado (1 mês): R$ 125,00
- Object Storage & CDN (200 GB): R$ 60,00
- Backups Automáticos Diários (1 unid.): R$ 25,00

Subtotal: R$ 210,00
Tax (8%): R$ 16,80
Total Due: R$ 226,80 BRL`,
      },
      action_items: {
        label: "Áudio / Tarefas",
        shortDescription:
          "Transforma transcrições de áudio ou atas de reunião em tarefas priorizadas com responsáveis.",
        sampleLabel: "Transcrição de Alinhamento",
        sampleInput: `Nota de voz — Alinhamento de Sprint (2026-04-10):
Pessoal, resumo rápido da revisão de hoje para a versão v1.9.
1) Murillo precisa finalizar as políticas de Row Level Security no Supabase para divisão de gastos até 2026-04-14 — prioridade alta antes de subir para produção.
2) Ana vai exportar os arquivos de teste OFX e conferir a codificação CSV até 2026-04-16 (prioridade média).
3) Lucas pode atualizar o manifesto de cache offline do PWA na próxima semana até 2026-04-20 (prioridade baixa).
No geral todos estão empolgados com o lançamento!`,
      },
    },
  },
};
