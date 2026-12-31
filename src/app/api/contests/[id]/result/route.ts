import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { getTranslations } from "next-intl/server";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { saveContestResult } from "@/service/ContestService";
import { hasMinimumRole, isMayor } from "@/utils/roleUtils";

/** Largest value of an INT column */
const MAX_INT = 2147483647;

const isWholeNumber = (value: unknown, min: number): value is number =>
  Number.isInteger(value) && (value as number) >= min && (value as number) <= MAX_INT;

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { searchParams } = new URL(request.url);
  const locale = searchParams.get("locale") || "de";
  const t = await getTranslations({ locale, namespace: "api" });

  try {
    const session = await getServerSession(authOptions);

    if (isMayor(session)) {
      const tUser = await getTranslations({ locale, namespace: "user" });
      return NextResponse.json(
        { message: tUser("mayor_readonly_notice"), error: "MayorReadonly" },
        { status: 403 },
      );
    }

    if (!hasMinimumRole(session, "Employee")) {
      return NextResponse.json({ message: t("errors.unauthorized") }, { status: 403 });
    }

    const { id } = await params;
    const contestId = Number(id);
    const body = await request.json().catch(() => null);
    const { type, itemId, pieces, place } = body ?? {};

    if (
      !isWholeNumber(contestId, 1) ||
      (type !== "STATUE" && type !== "SPECIAL_COAT") ||
      !isWholeNumber(itemId, 1) ||
      !isWholeNumber(pieces, 0) ||
      !isWholeNumber(place, 1)
    ) {
      return NextResponse.json({ message: t("contest.invalid_result") }, { status: 400 });
    }

    const members = await saveContestResult(contestId, { type, itemId, pieces, place });
    if (members === null) {
      return NextResponse.json({ message: t("contest.not_found") }, { status: 404 });
    }

    return NextResponse.json({ success: true, members }, { status: 200 });
  } catch (error) {
    console.error("API Error [Contest Result]:", error);
    return NextResponse.json({ message: t("contest.result_error") }, { status: 500 });
  }
}
