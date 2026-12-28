import "server-only";
import { SUPPORTED_LOCALES } from "@/constants/languages";
import { translateTexts } from "@/utils/translate";

export interface AnimalTextTranslation {
  languageCode: string;
  name: string;
  description: string;
}

/**
 * Translates an English animal name and description into all other supported languages.
 * Nothing is saved. Throws a DeepLError if one of the languages fails.
 */
export async function translateAnimalText(
  name: string,
  description: string,
): Promise<AnimalTextTranslation[]> {
  const texts = description ? [name, description] : [name];
  const translations: AnimalTextTranslation[] = [];

  // One language after the other, because DeepL rejects too many parallel requests
  for (const languageCode of SUPPORTED_LOCALES.filter((code) => code !== "en")) {
    const [translatedName, translatedDescription = ""] = await translateTexts(texts, languageCode);
    translations.push({ languageCode, name: translatedName, description: translatedDescription });
  }
  return translations;
}
