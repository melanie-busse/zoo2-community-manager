import { beforeEach, describe, expect, test, vi } from "vitest";
import { getServerSession } from "next-auth/next";

import { saveContestResult } from "@/service/ContestService";
import { PUT } from "./route";

vi.mock("@/service/ContestService", () => ({ saveContestResult: vi.fn() }));
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockResolvedValue((key: string) => key),
}));
vi.mock("next-auth/next", () => ({ getServerSession: vi.fn() }));
vi.mock("@/app/api/auth/[...nextauth]/route", () => ({ authOptions: {} }));

const valid = { type: "STATUE", itemId: 100, pieces: 20, place: 3 };
const put = (body: unknown, id = "5") =>
  PUT(
    new Request("http://localhost/api/contests/5/result", {
      method: "PUT",
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ id }) },
  );

describe("PUT /api/contests/[id]/result", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getServerSession).mockResolvedValue({ user: { role: "Employee", roleId: 3 } });
    vi.mocked(saveContestResult).mockResolvedValue(2);
  });

  test("speichert ab der Rolle Employee und meldet die Anzahl der Mitglieder", async () => {
    const response = await put(valid);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true, members: 2 });
    expect(saveContestResult).toHaveBeenCalledWith(5, valid);
  });

  test.each([
    ["ohne Session", null],
    ["Mitglied", { user: { role: "Member", roleId: 4 } }],
    ["Bürgermeister", { user: { role: "Mayor", roleId: 0 } }],
  ])("%s: 403 und nichts wird gespeichert", async (_name, session) => {
    vi.mocked(getServerSession).mockResolvedValue(session);

    expect((await put(valid)).status).toBe(403);
    expect(saveContestResult).not.toHaveBeenCalled();
  });

  test.each([
    [{ ...valid, pieces: -1 }],
    [{ ...valid, pieces: 1.5 }],
    [{ ...valid, pieces: "20" }],
    [{ ...valid, pieces: 3000000000 }],
    [{ ...valid, place: 0 }],
    [{ ...valid, place: null }],
    [{ ...valid, type: "OTHER" }],
    [{ ...valid, itemId: undefined }],
    [null],
  ])("400 bei ungültigen Werten: %j", async (body) => {
    expect((await put(body)).status).toBe(400);
    expect(saveContestResult).not.toHaveBeenCalled();
  });

  test("404, wenn das Tier nicht zum Wettbewerb gehört", async () => {
    vi.mocked(saveContestResult).mockResolvedValue(null);
    expect((await put(valid)).status).toBe(404);
  });

  test("500 bei einem Datenbankfehler", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(saveContestResult).mockRejectedValue(new Error("db"));
    expect((await put(valid)).status).toBe(500);
  });
});
