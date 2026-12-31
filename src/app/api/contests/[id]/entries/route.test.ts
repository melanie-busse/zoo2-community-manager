import { describe, test, expect, vi, beforeEach } from "vitest";
import { GET, POST } from "./route";
import {
  areContestEntriesClosed,
  getEntriesByContestAndUser,
  replaceContestEntries,
} from "@/service/ContestService";

vi.mock("@/service/ContestService", () => ({
  getEntriesByContestAndUser: vi.fn(),
  replaceContestEntries: vi.fn(),
  areContestEntriesClosed: vi.fn().mockResolvedValue(false),
}));

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockResolvedValue((key: string) => key),
}));

vi.mock("next-auth/next", () => ({
  getServerSession: vi.fn().mockResolvedValue({ user: { role: "Member", roleId: 4 } }),
}));

vi.mock("@/app/api/auth/[...nextauth]/route", () => ({
  authOptions: {},
}));

const makeParams = (id: string) =>
  ({ params: Promise.resolve({ id }) }) as any;

describe("Contest Entries API Route Handler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ==========================================
  // GET
  // ==========================================

  describe("GET", () => {
    const mockEntries = [
      { id: 1, animalId: 10, level: 5, count: 3 },
      { id: 2, animalId: 11, level: 3, count: 7 },
    ];

    test("gibt Einträge für Contest und User zurück", async () => {
      vi.mocked(getEntriesByContestAndUser).mockResolvedValue(mockEntries as any);

      const request = new Request(
        "http://localhost:3000/api/contests/42/entries?userId=7",
      );
      const response = await GET(request, makeParams("42"));
      const data = await response.json();

      expect(getEntriesByContestAndUser).toHaveBeenCalledWith(42, 7);
      expect(response.status).toBe(200);
      expect(data).toEqual(mockEntries);
    });

    test.each([
      ["ohne Session", null],
      ["für Besucher", { user: { role: "Visitor", roleId: 5 } }],
    ])("gibt %s Status 403 zurück und lädt keine Einträge", async (_name, session) => {
      const { getServerSession } = await import("next-auth/next");
      vi.mocked(getServerSession).mockResolvedValueOnce(session);

      const request = new Request("http://localhost:3000/api/contests/42/entries?userId=7");
      const response = await GET(request, makeParams("42"));

      expect(response.status).toBe(403);
      expect(getEntriesByContestAndUser).not.toHaveBeenCalled();
    });

    test("erlaubt dem Bürgermeister den Lesezugriff", async () => {
      const { getServerSession } = await import("next-auth/next");
      vi.mocked(getServerSession).mockResolvedValueOnce({ user: { role: "Mayor", roleId: 0 } });
      vi.mocked(getEntriesByContestAndUser).mockResolvedValue(mockEntries as any);

      const request = new Request("http://localhost:3000/api/contests/42/entries?userId=7");
      const response = await GET(request, makeParams("42"));

      expect(response.status).toBe(200);
    });

    test("gibt Status 400 zurück wenn userId fehlt", async () => {
      const request = new Request(
        "http://localhost:3000/api/contests/42/entries",
      );
      const response = await GET(request, makeParams("42"));

      expect(response.status).toBe(400);
    });

    test("gibt Status 400 zurück wenn contestId keine Zahl ist", async () => {
      const request = new Request(
        "http://localhost:3000/api/contests/abc/entries?userId=7",
      );
      const response = await GET(request, makeParams("abc"));

      expect(response.status).toBe(400);
    });

    test("gibt Status 500 zurück wenn der Service einen Fehler wirft", async () => {
      vi.mocked(getEntriesByContestAndUser).mockRejectedValue(new Error("DB-Fehler"));

      const request = new Request(
        "http://localhost:3000/api/contests/42/entries?userId=7",
      );
      const response = await GET(request, makeParams("42"));

      expect(response.status).toBe(500);
    });
  });

  // ==========================================
  // POST
  // ==========================================

  describe("POST", () => {
    const validBody = {
      userId: 7,
      entries: [
        { animalId: 10, level: 5, count: 3 },
        { animalId: 11, level: 3, count: 7 },
      ],
    };

    test("speichert Einträge und gibt Status 201 zurück", async () => {
      vi.mocked(replaceContestEntries).mockResolvedValue({ count: 2 } as any);

      const request = new Request("http://localhost:3000/api/contests/42/entries", {
        method: "POST",
        body: JSON.stringify(validBody),
      });
      const response = await POST(request, makeParams("42"));
      const data = await response.json();

      expect(replaceContestEntries).toHaveBeenCalledWith(42, 7, validBody.entries);
      expect(response.status).toBe(201);
      expect(data.success).toBe(true);
    });

    test("gibt Status 409 zurück und speichert nichts, sobald ein Tier ausgewählt ist", async () => {
      vi.mocked(areContestEntriesClosed).mockResolvedValueOnce(true);

      const request = new Request("http://localhost:3000/api/contests/42/entries", {
        method: "POST",
        body: JSON.stringify(validBody),
      });
      const response = await POST(request, makeParams("42"));

      expect(response.status).toBe(409);
      expect(replaceContestEntries).not.toHaveBeenCalled();
    });

    test("gibt Status 403 zurück wenn keine Session vorhanden", async () => {
      const { getServerSession } = await import("next-auth/next");
      vi.mocked(getServerSession).mockResolvedValueOnce(null);

      const request = new Request("http://localhost:3000/api/contests/42/entries", {
        method: "POST",
        body: JSON.stringify(validBody),
      });
      const response = await POST(request, makeParams("42"));

      expect(response.status).toBe(403);
    });

    test("gibt Status 400 zurück wenn userId fehlt", async () => {
      const request = new Request("http://localhost:3000/api/contests/42/entries", {
        method: "POST",
        body: JSON.stringify({ entries: validBody.entries }),
      });
      const response = await POST(request, makeParams("42"));

      expect(response.status).toBe(400);
    });

    test("erlaubt eine leere Liste, um die letzten Einträge zu entfernen", async () => {
      const request = new Request("http://localhost:3000/api/contests/42/entries", {
        method: "POST",
        body: JSON.stringify({ userId: 7, entries: [] }),
      });
      const response = await POST(request, makeParams("42"));

      expect(response.status).toBe(201);
      expect(replaceContestEntries).toHaveBeenCalledWith(42, 7, []);
    });

    test("gibt Status 400 zurück wenn contestId keine Zahl ist", async () => {
      const request = new Request("http://localhost:3000/api/contests/abc/entries", {
        method: "POST",
        body: JSON.stringify(validBody),
      });
      const response = await POST(request, makeParams("abc"));

      expect(response.status).toBe(400);
    });

    test("gibt Status 500 zurück wenn der Service einen Fehler wirft", async () => {
      vi.mocked(replaceContestEntries).mockRejectedValue(new Error("DB-Fehler"));

      const request = new Request("http://localhost:3000/api/contests/42/entries", {
        method: "POST",
        body: JSON.stringify(validBody),
      });
      const response = await POST(request, makeParams("42"));

      expect(response.status).toBe(500);
    });
  });
});