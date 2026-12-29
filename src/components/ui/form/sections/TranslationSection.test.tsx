import React, { useEffect, useState } from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "styled-components";
import { toast } from "react-toastify";

import { theme } from "@/styles/theme";
import { SUPPORTED_LANGUAGES } from "@/constants/languages";
import { confirmDeleteDialog } from "@/utils/alerts";
import common from "../../../../../messages/de/common.json";
import user from "../../../../../messages/de/user.json";
import TranslationSection from "./TranslationSection";

vi.mock("react-toastify", () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));
vi.mock("@/utils/alerts", () => ({ confirmDeleteDialog: vi.fn() }));
vi.mock("@/components/page-structure/Elements/InfoAccordion", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

// "note" stands for a field that the form keeps but does not show
const text = (languageCode: string, title: string, description = "", note = "") => ({
  languageCode,
  title,
  description,
  note,
});
type Text = ReturnType<typeof text>;

const answer = (withDescription = true) => ({
  ok: true,
  json: async () => ({
    translations: ["de", "da", "fr", "nl", "es"].map((code) => ({
      languageCode: code,
      texts: withDescription ? [`${code}-name`, `${code}-text`] : [`${code}-name`],
    })),
  }),
});

let current: Text[];
function Harness({ initial }: { initial: Text[] }) {
  const [texts, setTexts] = useState(initial);
  useEffect(() => {
    current = texts;
  }, [texts]);
  return (
    <TranslationSection
      title="Translations"
      languageLabel="Language"
      fields={[
        { key: "title", label: "Title" },
        { key: "description", label: "Description", type: "textarea" },
      ]}
      emptyText={{ title: "", description: "", note: "" }}
      texts={texts}
      setTexts={setTexts}
      dbLanguages={SUPPORTED_LANGUAGES}
    />
  );
}

const renderSection = (texts: Text[]) =>
  render(
    <NextIntlClientProvider locale="de" messages={{ common, user }}>
      <ThemeProvider theme={theme}>
        <Harness initial={texts} />
      </ThemeProvider>
    </NextIntlClientProvider>,
  );

const deepl = common.deepl;
const button = () => screen.getByRole("button", { name: deepl.button });
const names = () => Object.fromEntries(current.map((t) => [t.languageCode, t.title]));

describe("TranslationSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockResolvedValue(answer());
  });

  test("is disabled with a hint while the English name is missing", () => {
    renderSection([text("de", "Löwe"), text("en", " ", "A big cat")]);
    expect(button()).toBeDisabled();
    expect(screen.getByText(deepl.missingEnglish)).toBeInTheDocument();
  });

  test("adds missing languages and fills empty rows without asking", async () => {
    renderSection([text("en", "Lion", "A big cat"), text("de", "")]);
    fireEvent.click(button());

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith(deepl.success));
    expect(confirmDeleteDialog).not.toHaveBeenCalled();
    expect(names()).toEqual({
      en: "Lion",
      de: "de-name",
      da: "da-name",
      fr: "fr-name",
      nl: "nl-name",
      es: "es-name",
    });
    expect(screen.getByDisplayValue("fr-text")).toBeInTheDocument();
    // Only the translation request, nothing is saved
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch.mock.calls[0][0]).toBe("/api/translations/deepl");
    expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toEqual({
      texts: ["Lion", "A big cat"],
    });
    // New rows have every field of the form
    expect(current.at(-1)).toEqual(text("es", "es-name", "es-text"));
  });

  test("keeps existing texts if overwriting is declined", async () => {
    vi.mocked(confirmDeleteDialog).mockResolvedValue(false);
    renderSection([text("en", "Lion"), text("de", "Löwe"), text("fr", "")]);
    fireEvent.click(button());

    await waitFor(() => expect(confirmDeleteDialog).toHaveBeenCalled());
    expect(vi.mocked(confirmDeleteDialog).mock.calls[0][0].text).toMatch(/: DE$/);
    expect(mockFetch).not.toHaveBeenCalled();
    expect(names().de).toBe("Löwe");
  });

  test("keeps existing descriptions if there is no English description", async () => {
    vi.mocked(confirmDeleteDialog).mockResolvedValue(true);
    mockFetch.mockResolvedValue(answer(false));
    renderSection([text("en", "Lion"), text("de", "Löwe", "Eine Katze", "x")]);
    fireEvent.click(button());

    await waitFor(() => expect(names().de).toBe("de-name"));
    expect(current[1]).toEqual(text("de", "de-name", "Eine Katze", "x"));
  });

  test("adds, edits and removes rows by hand", () => {
    renderSection([text("de", "Löwe")]);
    fireEvent.click(screen.getByRole("button", { name: common.addRow }));
    fireEvent.change(document.getElementById("input-en-title")!, { target: { value: "Lion" } });
    expect(current).toEqual([text("de", "Löwe"), text("en", "Lion")]);

    fireEvent.click(screen.getAllByRole("button", { name: "🗑️" })[0]);
    expect(current).toEqual([text("en", "Lion")]);
  });

  test("is disabled and shows the loading text during the request", async () => {
    let finish: (value: unknown) => void = () => {};
    mockFetch.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    renderSection([text("en", "Lion")]);
    fireEvent.click(button());

    expect(await screen.findByRole("button", { name: deepl.translating })).toBeDisabled();
    finish(answer());
    await waitFor(() => expect(button()).toBeEnabled());
  });

  test.each([
    ["quota", deepl.errors.quota],
    ["rate_limit", deepl.errors.rate_limit],
    ["something_else", deepl.errors.unavailable],
  ])("shows a message for the error %s and changes nothing", async (error, message) => {
    mockFetch.mockResolvedValue({ ok: false, json: async () => ({ error }) });
    renderSection([text("en", "Lion")]);
    fireEvent.click(button());

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(message));
    expect(names()).toEqual({ en: "Lion" });
    expect(button()).toBeEnabled();
  });

  test("shows a message for network errors", async () => {
    mockFetch.mockRejectedValue(new TypeError("Failed to fetch"));
    renderSection([text("en", "Lion")]);
    fireEvent.click(button());
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(deepl.errors.network));
  });

  test("shows the read-only notice for the mayor", async () => {
    mockFetch.mockResolvedValue({ ok: false, json: async () => ({ error: "MayorReadonly" }) });
    renderSection([text("en", "Lion")]);
    fireEvent.click(button());
    await waitFor(() => expect(toast.info).toHaveBeenCalledWith(user.mayor_readonly_notice));
  });
});
