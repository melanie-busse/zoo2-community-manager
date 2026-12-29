import "server-only";
import { SUPPORTED_LOCALES } from "@/constants/languages";
import { translateTexts } from "@/utils/translate";

export interface LanguageTranslation {
  languageCode: string;
  /** In the same order as the English texts. */
  texts: string[];
}

/**
 * Translates English texts into all other supported languages.
 * Nothing is saved. Throws a DeepLError if one of the languages fails.
 */
export async function translateFromEnglish(texts: string[]): Promise<LanguageTranslation[]> {
  const translations: LanguageTranslation[] = [];

  // One language after the other, because DeepL rejects too many parallel requests
  for (const languageCode of SUPPORTED_LOCALES.filter((code) => code !== "en")) {
    translations.push({ languageCode, texts: await translateTexts(texts, languageCode) });
  }
  return translations;
}
