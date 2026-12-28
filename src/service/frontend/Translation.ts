import type { AnimalTextTranslation } from "@/service/TranslationService";

const failWith = (code: string) => Object.assign(new Error(code), { code });

/** Codes the server may answer with; everything else is shown as "unavailable". */
const KNOWN_CODES = [
  "MayorReadonly",
  "invalid_input",
  "unauthorized",
  "quota",
  "rate_limit",
  "not_configured",
];

/** Translates the English animal text via DeepL. Errors carry a `code` for the message to show. */
export async function translateAnimalTextOnClient(
  name: string,
  description: string,
): Promise<AnimalTextTranslation[]> {
  let response: Response;
  try {
    response = await fetch("/api/translations/deepl", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
  } catch {
    throw failWith("network");
  }

  const result = await response.json().catch(() => null);
  if (!response.ok || !Array.isArray(result?.translations)) {
    throw failWith(KNOWN_CODES.includes(result?.error) ? result.error : "unavailable");
  }
  return result.translations;
}
