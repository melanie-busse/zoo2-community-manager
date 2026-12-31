import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { getTranslations } from "next-intl/server";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { ContestSelectionLockedError, setContestSelection } from "@/service/ContestService";
import { ContestSelection } from "@/types/contest";
import { hasMinimumRole, isMayor } from "@/utils/roleUtils";

function isSelection(value: any): value is ContestSelection {
  return (
    (value?.type === "STATUE" || value?.type === "SPECIAL_COAT") &&
    Number.isSafeInteger(value.itemId) &&
    value.itemId > 0
  );
}

/** Body: { selection: { type, itemId } } or { selection: null } to clear it */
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
    const selection = (await request.json().catch(() => null))?.selection;

    if (!Number.isSafeInteger(contestId) || (selection !== null && !isSelection(selection))) {
      return NextResponse.json({ message: t("errors.invalid_id") }, { status: 400 });
    }

    const saved = await setContestSelection(
      contestId,
      selection && { type: selection.type, itemId: selection.itemId },
    );
    if (!saved) {
      return NextResponse.json({ message: t("contest.not_found") }, { status: 404 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    if (error instanceof ContestSelectionLockedError) {
      return NextResponse.json({ message: t("contest.selection_locked") }, { status: 409 });
    }
    console.error("API Error [Contest Selection]:", error);
    return NextResponse.json({ message: t("contest.selection_error") }, { status: 500 });
  }
}
