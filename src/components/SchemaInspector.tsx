import { EXTRACTION_SCHEMAS, type SchemaId } from "../schemas/extractionSchemas";
import { buildGeminiRequest } from "../services/geminiClient";
import type { AppTranslations } from "../i18n/translations";

interface SchemaInspectorProps {
  schemaId: SchemaId;
  inputText: string;
  view: "schema" | "payload";
  t: AppTranslations;
}

export function SchemaInspector({ schemaId, inputText, view, t }: SchemaInspectorProps) {
  const schema = EXTRACTION_SCHEMAS[schemaId];
  const content =
    view === "schema"
      ? JSON.stringify(schema.responseSchema, null, 2)
      : JSON.stringify(buildGeminiRequest(schemaId, inputText), null, 2);

  return (
    <div className="inspector-wrap">
      <p className="inspector-note">
        {view === "schema" ? t.inspectorSchemaNote : t.inspectorPayloadNote}
      </p>
      <pre className="code-block">
        <code>{content}</code>
      </pre>
    </div>
  );
}
