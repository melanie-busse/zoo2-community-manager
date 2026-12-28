import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { translateAnimalText } from "@/service/TranslationService";
import { hasMinimumRole, isMayor } from "@/utils/roleUtils";
import { DeepLError, type DeepLErrorCode } from "@/utils/translate";

const MAX_NAME_LENGTH = 255;
const MAX_DESCRIPTION_LENGTH = 10_000;

const ERROR_STATUS: Record<DeepLErrorCode, number> = {
  not_configured: 500,
  quota: 503,
  rate_limit: 429,
  unavailable: 502,
};

function parseBody(body: unknown): { name: string; description: string } | null {
  if (typeof body !== "object" || body === null) return null;
  const { name, description = "" } = body as Record<string, unknown>;
  if (typeof name !== "string" || typeof description !== "string") return null;

  const input = { name: name.trim(), description: description.trim() };
  if (!input.name || input.name.length > MAX_NAME_LENGTH) return null;
  if (input.description.length > MAX_DESCRIPTION_LENGTH) return null;
  return input;
}

/** Translates an English animal text into the other languages without saving it. */
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (isMayor(session)) {
    return NextResponse.json({ error: "MayorReadonly" }, { status: 403 });
  }
  if (!hasMinimumRole(session, "Director")) {
    return NextResponse.json({ error: "unauthorized" }, { status: 403 });
  }

  const input = parseBody(await request.json().catch(() => null));
  if (!input) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  try {
    const translations = await translateAnimalText(input.name, input.description);
    return NextResponse.json({ translations });
  } catch (error) {
    console.error("[API] Error during DeepL translation:", error);
    const code = error instanceof DeepLError ? error.code : "unavailable";
    return NextResponse.json({ error: code }, { status: ERROR_STATUS[code] });
  }
}
