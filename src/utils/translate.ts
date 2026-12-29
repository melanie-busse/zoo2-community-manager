export type DeepLErrorCode = "not_configured" | "quota" | "rate_limit" | "unavailable";

export class DeepLError extends Error {
  constructor(
    public readonly code: DeepLErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "DeepLError";
  }
}

// DeepL erwartet Sprachcodes in Großbuchstaben, einige haben Sonderformen
const DEEPL_LANGUAGES: Record<string, string> = {
  de: "DE",
  da: "DA",
  nl: "NL",
  fr: "FR",
  es: "ES",
  en: "EN",
};

const REQUEST_TIMEOUT_MS = 15_000;

function toErrorCode(status: number): DeepLErrorCode {
  if (status === 456) return "quota";
  if (status === 429) return "rate_limit";
  if (status === 401 || status === 403) return "not_configured";
  return "unavailable";
}

/**
 * Übersetzt mehrere englische Texte in einem Request über die DeepL API.
 * Benötigt DEEPL_API_KEY in .env.local
 * Free Plan: 500.000 Zeichen/Monat kostenlos (deepl.com/pro-api)
 *
 * @param texts - Die zu übersetzenden englischen Texte (nicht leer)
 * @param targetLang - Die Zielsprache (z.B. 'de', 'da', 'nl', 'fr', 'es')
 * @returns Die Übersetzungen in derselben Reihenfolge
 * @throws DeepLError wenn die Übersetzung nicht möglich ist
 */
export async function translateTexts(texts: string[], targetLang: string): Promise<string[]> {
  const apiKey = process.env.DEEPL_API_KEY;
  if (!apiKey) {
    throw new DeepLError("not_configured", "DEEPL_API_KEY is not set in .env.local");
  }

  // DeepL Free API endpoint (für Free-Plan Keys die auf :fx enden)
  const isFreeKey = apiKey.endsWith(":fx");
  const baseUrl = isFreeKey
    ? "https://api-free.deepl.com/v2/translate"
    : "https://api.deepl.com/v2/translate";

  let translations: { text: string }[] | undefined;
  try {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: {
        Authorization: `DeepL-Auth-Key ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: texts,
        source_lang: "EN",
        target_lang: DEEPL_LANGUAGES[targetLang] ?? targetLang.toUpperCase(),
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new DeepLError(toErrorCode(res.status), `DeepL API Fehler (${res.status}): ${err}`);
    }

    ({ translations } = (await res.json()) as { translations?: { text: string }[] });
  } catch (error) {
    if (error instanceof DeepLError) throw error;
    throw new DeepLError("unavailable", `DeepL nicht erreichbar: ${error}`);
  }

  if (translations?.length !== texts.length || translations.some((tr) => !tr.text?.trim())) {
    throw new DeepLError("unavailable", "DeepL hat keine vollständige Übersetzung geliefert");
  }
  return translations.map((tr) => tr.text);
}

/**
 * Übersetzt einen einzelnen Text und fällt bei Fehlern auf den Originaltext zurück (Auto-Import).
 *
 * @param text - Der zu übersetzende englische Text
 * @param targetLang - Die Zielsprache (z.B. 'de', 'da', 'nl', 'fr', 'es')
 * @returns Der übersetzte Text oder der Originaltext als Fallback
 */
export async function translateText(text: string, targetLang: string): Promise<string> {
  if (!text || text.trim() === "") return "";

  try {
    const [translated] = await translateTexts([text], targetLang);
    return translated;
  } catch (error) {
    console.error(`Übersetzungsfehler (${targetLang}), verwende Originaltext:`, error);
    return text;
  }
}
