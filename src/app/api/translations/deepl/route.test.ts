import { beforeEach, describe, expect, test, vi } from "vitest";
import { getServerSession } from "next-auth/next";
import { POST } from "./route";

vi.mock("server-only", () => ({}));
vi.mock("next-auth/next", () => ({ getServerSession: vi.fn() }));
vi.mock("@/app/api/auth/[...nextauth]/route", () => ({ authOptions: {} }));

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

const post = (body: unknown) =>
  POST(
    new Request("http://localhost/api/translations/deepl", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

const loginAs = (role: string, roleId: number) =>
  vi.mocked(getServerSession).mockResolvedValue({ user: { role, roleId } } as any);

describe("POST /api/translations/deepl", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("DEEPL_API_KEY", "test-key:fx");
    loginAs("Director", 2);
    // Answers with "<LANG>:<text>" so that language and order can be checked
    mockFetch.mockImplementation(async (_url: string, init: RequestInit) => {
      const { text, target_lang } = JSON.parse(init.body as string);
      return {
        ok: true,
        json: async () => ({
          translations: text.map((t: string) => ({ text: `${target_lang}:${t}` })),
        }),
      };
    });
  });

  test("translates name and description into the five other languages", async () => {
    const response = await post({ name: " Lion ", description: "A big cat" });

    expect(response.status).toBe(200);
    expect((await response.json()).translations).toEqual(
      ["de", "da", "fr", "nl", "es"].map((code) => ({
        languageCode: code,
        name: `${code.toUpperCase()}:Lion`,
        description: `${code.toUpperCase()}:A big cat`,
      })),
    );
    expect(JSON.parse(mockFetch.mock.calls[0][1].body).source_lang).toBe("EN");
  });

  test("translates only the name if there is no description", async () => {
    const { translations } = await (await post({ name: "Lion" })).json();
    expect(translations[0]).toEqual({ languageCode: "de", name: "DE:Lion", description: "" });
  });

  test.each([
    ["missing name", { description: "A big cat" }],
    ["blank name", { name: "   " }],
    ["wrong type", { name: 5 }],
    ["wrong description type", { name: "Lion", description: 5 }],
    ["too long name", { name: "x".repeat(256) }],
    ["too long description", { name: "Lion", description: "x".repeat(10_001) }],
    ["invalid JSON", "{"],
    ["null", null],
  ])("rejects invalid input: %s", async (_label, body) => {
    const response = await post(body);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "invalid_input" });
    expect(mockFetch).not.toHaveBeenCalled();
  });

  test.each([
    ["Employee", 3, "unauthorized"],
    ["Mayor", 0, "MayorReadonly"],
  ])("does not call DeepL for the role %s", async (role, roleId, error) => {
    loginAs(role, roleId);
    const response = await post({ name: "Lion" });
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error });
    expect(mockFetch).not.toHaveBeenCalled();
  });

  test("rejects requests without a session", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    expect((await post({ name: "Lion" })).status).toBe(403);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  test.each([
    [456, 503, "quota"],
    [429, 429, "rate_limit"],
    [403, 500, "not_configured"],
    [500, 502, "unavailable"],
  ])("maps DeepL status %i to %i (%s)", async (deeplStatus, status, error) => {
    mockFetch.mockResolvedValue({ ok: false, status: deeplStatus, text: async () => "error" });
    const response = await post({ name: "Lion" });
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ error });
  });

  test("reports a network error to DeepL", async () => {
    mockFetch.mockRejectedValue(new Error("offline"));
    const response = await post({ name: "Lion" });
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "unavailable" });
  });
});
