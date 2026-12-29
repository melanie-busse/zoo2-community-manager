import { describe, test, expect, vi, beforeEach } from "vitest";
import { POST } from "./route";

vi.mock("next-auth/next", () => ({
  getServerSession: vi.fn().mockResolvedValue({ user: { role: "Director", roleId: 2 } }),
}));

vi.mock("@/app/api/auth/[...nextauth]/route", () => ({
  authOptions: {},
}));

vi.mock("@/service/FandomService", () => ({
  syncBreedingChancesFromApi: vi.fn(),
}));

import { getServerSession } from "next-auth/next";
import { syncBreedingChancesFromApi } from "@/service/FandomService";

describe("POST /api/admin/sync-breeding-chances", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test.each([
    ["without a session", null],
    ["for a visitor", { user: { role: "Visitor", roleId: 5 } }],
    ["for an employee", { user: { role: "Employee", roleId: 3 } }],
    ["for the mayor", { user: { role: "Mayor", roleId: 0 } }],
  ])("returns 403 %s and does not start the sync", async (_name, session) => {
    vi.mocked(getServerSession).mockResolvedValueOnce(session);

    const res = await POST();

    expect(res.status).toBe(403);
    expect(syncBreedingChancesFromApi).not.toHaveBeenCalled();
  });

  test("returns 200 on success", async () => {
    vi.mocked(syncBreedingChancesFromApi).mockResolvedValue(undefined);

    const res = await POST();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
  });

  test("returns 500 when sync throws", async () => {
    vi.mocked(syncBreedingChancesFromApi).mockRejectedValue(new Error("Wiki unavailable"));

    const res = await POST();
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toBe("Wiki unavailable");
  });

  test("returns generic message when error has no message", async () => {
    vi.mocked(syncBreedingChancesFromApi).mockRejectedValue({});

    const res = await POST();
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toBe("Internal server error");
  });
});
