import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { syncBreedingChancesFromApi } from "@/service/FandomService";
import { hasMinimumRole, isMayor } from "@/utils/roleUtils";

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    if (isMayor(session)) {
      return NextResponse.json({ error: "MayorReadonly" }, { status: 403 });
    }
    if (!hasMinimumRole(session, "Director")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await syncBreedingChancesFromApi();
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Breeding chances sync error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}