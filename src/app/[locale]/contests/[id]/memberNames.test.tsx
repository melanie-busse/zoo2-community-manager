import { beforeEach, describe, expect, test, vi } from "vitest";
import { getServerSession } from "next-auth";

import { getContestById, getMembers, getResultsByContestId } from "@/service/ContestService";
import { getClubPuzzlePieces } from "@/service/ZooInventoryService";
import ContestDetailPage from "./page";
import ContestEntriesPage from "./entries/page";

vi.mock("next-auth", () => ({ getServerSession: vi.fn() }));
vi.mock("@/app/api/auth/[...nextauth]/route", () => ({ authOptions: {} }));
vi.mock("@/service/ContestService", () => ({
  getContestById: vi.fn(),
  getMembers: vi.fn(),
  getResultsByContestId: vi.fn(),
}));
vi.mock("@/service/ZooInventoryService", () => ({ getClubPuzzlePieces: vi.fn() }));
vi.mock("./ContestDetailClient", () => ({ default: () => null }));
vi.mock("./entries/ContestEntriesClient", () => ({ default: () => null }));
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(async () => (_key: string, { number }: { number: number }) =>
    `Mitglied ${number}`),
}));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`redirect:${url}`);
  }),
  notFound: vi.fn(() => {
    throw new Error("notFound");
  }),
}));

const members = [
  { id: 9, name: "Alice", upjersname: "Alice99" },
  { id: 2, name: "Bob", upjersname: null },
];
const results = [
  { id: 1, user: members[0], level: 3, count: 7 },
  { id: 2, user: members[1], level: 5, count: 1 },
];
const props = { params: Promise.resolve({ id: "42", locale: "de" }) };
const pages = [
  ["contest details", ContestDetailPage],
  ["contest entries", ContestEntriesPage],
] as const;

const loginAs = (role: string | null, roleId?: number) =>
  vi.mocked(getServerSession).mockResolvedValue(role ? { user: { id: 1, role, roleId } } : null);

describe("member names on the contest pages", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getContestById).mockResolvedValue({
      id: 42,
      conteststatue: [{ animalId: 5 }],
      contestspecialcoat: [{ specialCoatId: 5 }],
    } as any);
    vi.mocked(getClubPuzzlePieces).mockResolvedValue({
      members,
      statues: [{ animalId: 5, userid: 9, puzzlePieces: 75 }],
      specialCoats: [{ specialCoatId: 5, userid: 2, puzzlePieces: 100 }],
    });
    vi.mocked(getMembers).mockResolvedValue(members);
    vi.mocked(getResultsByContestId).mockResolvedValue(results as any);
  });

  test.each(pages)("%s: the mayor receives no real names", async (_name, Page) => {
    loginAs("Mayor", 0);

    // The props are what is sent to the browser
    const sent = JSON.stringify((await Page(props)).props);

    expect(sent).not.toMatch(/Alice|Bob/);
    expect(sent).toContain("Mitglied 1");
    expect(sent).toContain("Mitglied 2");
  });

  test("a member has the same number on both pages", async () => {
    loginAs("Mayor", 0);

    const detail = (await ContestDetailPage(props)).props.results;
    const entries = (await ContestEntriesPage(props)).props.members;

    expect(detail[0].user).toMatchObject({ id: 9, name: "Mitglied 2" });
    expect(detail[0]).toMatchObject({ level: 3, count: 7 });
    expect(entries.map((m: any) => [m.id, m.name])).toEqual([
      [2, "Mitglied 1"],
      [9, "Mitglied 2"],
    ]);
  });

  test("missing pieces are assigned per statue and special coat, anonymized for the mayor", async () => {
    loginAs("Mayor", 0);

    const { missingPieces } = (await ContestDetailPage(props)).props;

    expect(missingPieces).toEqual({
      statues: {
        5: [
          { userId: 9, name: "Mitglied 2", missing: 25 },
          { userId: 2, name: "Mitglied 1", missing: 100 },
        ],
      },
      specialCoats: { 5: [{ userId: 9, name: "Mitglied 2", missing: 100 }] },
    });
  });

  test("the entries page redirects to the contest once an animal is chosen", async () => {
    loginAs("Member", 4);
    vi.mocked(getContestById).mockResolvedValue({ id: 42, selectedType: "STATUE" } as any);

    await expect(ContestEntriesPage(props)).rejects.toThrow("redirect:/de/contests/42");
  });

  test.each(pages)("%s: club members see the real names", async (_name, Page) => {
    loginAs("Member", 4);

    const sent = JSON.stringify((await Page(props)).props);

    expect(sent).toContain("Alice99");
    expect(sent).not.toContain("Mitglied");
  });

  test.each(pages)("%s: visitors and guests are redirected", async (_name, Page) => {
    for (const [role, roleId] of [["Visitor", 5], [null]] as const) {
      loginAs(role, roleId);
      await expect(Page(props)).rejects.toThrow("redirect:/de/contests");
    }
    expect(getMembers).not.toHaveBeenCalled();
    expect(getResultsByContestId).not.toHaveBeenCalled();
    expect(getClubPuzzlePieces).not.toHaveBeenCalled();
  });
});
