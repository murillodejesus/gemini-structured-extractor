import {
  EXTRACTION_SCHEMAS,
  type ExtractedRecord,
  type SchemaId,
} from "../schemas/extractionSchemas";

export type GeminiModelId = "gemini-2.5-flash" | "gemini-2.0-flash";

export interface ExtractionResponse {
  data: ExtractedRecord;
  latencyMs: number;
  mode: "demo" | "live";
  model: string;
}

export function buildGeminiRequest(schemaId: SchemaId, inputText: string) {
  const schema = EXTRACTION_SCHEMAS[schemaId];
  return {
    system_instruction: {
      parts: [{ text: schema.systemInstruction }],
    },
    contents: [
      {
        role: "user",
        parts: [{ text: inputText }],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: "application/json",
      responseSchema: schema.responseSchema,
    },
  };
}

export async function extractWithGeminiApi(params: {
  apiKey: string;
  model: GeminiModelId;
  schemaId: SchemaId;
  inputText: string;
}): Promise<ExtractionResponse> {
  const { apiKey, model, schemaId, inputText } = params;
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new Error("Enter a Gemini API key to run in Live API mode.");
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(trimmedKey)}`;

  const payload = buildGeminiRequest(schemaId, inputText);
  const startedAt = performance.now();

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = `Gemini API error (HTTP ${response.status})`;
    try {
      const errorBody = (await response.json()) as {
        error?: { message?: string };
      };
      if (errorBody?.error?.message) {
        message = errorBody.error.message;
      }
    } catch {
      // keep default message
    }
    throw new Error(message);
  }

  const json = (await response.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string }>;
      };
    }>;
  };

  const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error("Gemini API returned an empty response payload.");
  }

  const parsed = JSON.parse(rawText) as ExtractedRecord;
  return {
    data: parsed,
    latencyMs: Math.round(performance.now() - startedAt),
    mode: "live",
    model,
  };
}
