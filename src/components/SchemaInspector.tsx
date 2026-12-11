import { EXTRACTION_SCHEMAS, type SchemaId } from "../schemas/extractionSchemas";
import { buildGeminiRequest } from "../services/geminiClient";

interface SchemaInspectorProps {
  schemaId: SchemaId;
  inputText: string;
  view: "schema" | "payload";
}

export function SchemaInspector({ schemaId, inputText, view }: SchemaInspectorProps) {
  const schema = EXTRACTION_SCHEMAS[schemaId];
  const content =
    view === "schema"
      ? JSON.stringify(schema.responseSchema, null, 2)
      : JSON.stringify(buildGeminiRequest(schemaId, inputText), null, 2);

  return (
    <div className="inspector-wrap">
      <p className="inspector-note">
        {view === "schema"
          ? "Exact OpenAPI-compatible responseSchema enforced by Gemini Structured Outputs:"
          : "Exact REST payload sent to POST /v1beta/models/{model}:generateContent:"}
      </p>
      <pre className="code-block">
        <code>{content}</code>
      </pre>
    </div>
  );
}
