import { beforeEach, describe, expect, test, vi } from "vitest";
import { getServerSession } from "next-auth/next";

import { ContestSelectionLockedError, setContestSelection } from "@/service/ContestService";
import { PUT } from "./route";

vi.mock("@/service/ContestService", () => ({
  setContestSelection: vi.fn(),
  ContestSelectionLockedError: class extends Error {},
}));
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockResolvedValue((key: string) => key),
}));
vi.mock("next-auth/next", () => ({ getServerSession: vi.fn() }));
vi.mock("@/app/api/auth/[...nextauth]/route", () => ({ authOptions: {} }));

const statue = { type: "STATUE", itemId: 3 };
const put = (body: unknown) =>
  PUT(
    new Request("http://localhost/api/contests/5/selection", {
      method: "PUT",
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ id: "5" }) },
  );

describe("PUT /api/contests/[id]/selection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getServerSession).mockResolvedValue({ user: { role: "Employee", roleId: 3 } });
    vi.mocked(setContestSelection).mockResolvedValue(true);
  });

  test.each([[statue], [null]])("speichert die Auswahl %j", async (selection) => {
    expect((await put({ selection })).status).toBe(200);
    expect(setContestSelection).toHaveBeenCalledWith(5, selection);
  });

  test.each([
    ["ohne Session", null],
    ["Mitglied", { user: { role: "Member", roleId: 4 } }],
    ["Bürgermeister", { user: { role: "Mayor", roleId: 0 } }],
  ])("%s: 403 und nichts wird gespeichert", async (_name, session) => {
    vi.mocked(getServerSession).mockResolvedValue(session);
    expect((await put({ selection: statue })).status).toBe(403);
    expect(setContestSelection).not.toHaveBeenCalled();
  });

  test.each([
    [{}],
    [{ selection: { type: "OTHER", itemId: 3 } }],
    [{ selection: { type: "STATUE", itemId: "3" } }],
    [null],
  ])("400 bei ungültigen Werten: %j", async (body) => {
    expect((await put(body)).status).toBe(400);
    expect(setContestSelection).not.toHaveBeenCalled();
  });

  test("409, wenn das Ergebnis schon eingetragen ist", async () => {
    vi.mocked(setContestSelection).mockRejectedValue(new ContestSelectionLockedError());
    expect((await put({ selection: null })).status).toBe(409);
  });

  test("404, wenn das Tier nicht zum Wettbewerb gehört", async () => {
    vi.mocked(setContestSelection).mockResolvedValue(false);
    expect((await put({ selection: statue })).status).toBe(404);
  });
});
