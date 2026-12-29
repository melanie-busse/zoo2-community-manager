import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { translateFromEnglish } from "@/service/TranslationService";
import { hasMinimumRole, isMayor } from "@/utils/roleUtils";
import { DeepLError, type DeepLErrorCode } from "@/utils/translate";

const MAX_TEXTS = 5;
const MAX_TEXT_LENGTH = 10_000;

const ERROR_STATUS: Record<DeepLErrorCode, number> = {
  not_configured: 500,
  quota: 503,
  rate_limit: 429,
  unavailable: 502,
};

function parseTexts(body: unknown): string[] | null {
  const texts = (body as { texts?: unknown } | null)?.texts;
  if (!Array.isArray(texts) || texts.length === 0 || texts.length > MAX_TEXTS) return null;
  if (!texts.every((text) => typeof text === "string")) return null;

  const trimmed = texts.map((text) => text.trim());
  return trimmed.every((text) => text && text.length <= MAX_TEXT_LENGTH) ? trimmed : null;
}

/** Translates English texts into the other languages without saving them. */
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (isMayor(session)) {
    return NextResponse.json({ error: "MayorReadonly" }, { status: 403 });
  }
  if (!hasMinimumRole(session, "Director")) {
    return NextResponse.json({ error: "unauthorized" }, { status: 403 });
  }

  const texts = parseTexts(await request.json().catch(() => null));
  if (!texts) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  try {
    const translations = await translateFromEnglish(texts);
    return NextResponse.json({ translations });
  } catch (error) {
    console.error("[API] Error during DeepL translation:", error);
    const code = error instanceof DeepLError ? error.code : "unavailable";
    return NextResponse.json({ error: code }, { status: ERROR_STATUS[code] });
  }
}
