import React, { useEffect, useState } from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "styled-components";
import { toast } from "react-toastify";

import { theme } from "@/styles/theme";
import { SUPPORTED_LANGUAGES } from "@/constants/languages";
import { confirmDeleteDialog } from "@/utils/alerts";
import animal from "../../../../../messages/de/animal.json";
import common from "../../../../../messages/de/common.json";
import user from "../../../../../messages/de/user.json";
import AnimalTranslationSection from "./AnimalTranslationSection";

vi.mock("react-toastify", () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));
vi.mock("@/utils/alerts", () => ({ confirmDeleteDialog: vi.fn() }));
vi.mock("@/components/page-structure/Elements/InfoAccordion", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

const text = (languageCode: string, animalName: string, animalDescription = "") => ({
  languageCode,
  animalName,
  animalDescription,
});

const answer = (withDescription = true) => ({
  ok: true,
  json: async () => ({
    translations: ["de", "da", "fr", "nl", "es"].map((code) => ({
      languageCode: code,
      name: `${code}-name`,
      description: withDescription ? `${code}-text` : "",
    })),
  }),
});

let current: any;
function Harness({ texts }: { texts: any[] }) {
  const [formData, setFormData] = useState<any>({ id: 7, animaltext: texts });
  useEffect(() => {
    current = formData;
  }, [formData]);
  return (
    <AnimalTranslationSection
      formData={formData}
      setFormData={setFormData}
      dbLanguages={SUPPORTED_LANGUAGES}
    />
  );
}

const renderSection = (texts: any[]) =>
  render(
    <NextIntlClientProvider locale="de" messages={{ animal, common, user }}>
      <ThemeProvider theme={theme}>
        <Harness texts={texts} />
      </ThemeProvider>
    </NextIntlClientProvider>,
  );

const deepl = animal.translationSection.deepl;
const button = () => screen.getByRole("button", { name: deepl.button });
const names = () =>
  Object.fromEntries(current.animaltext.map((t: any) => [t.languageCode, t.animalName]));

describe("AnimalTranslationSection: DeepL button", () => {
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
    expect(current.id).toBe(7);
    expect(screen.getByDisplayValue("fr-text")).toBeInTheDocument();
    // Only the translation request, nothing is saved
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch.mock.calls[0][0]).toBe("/api/translations/deepl");
    expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toEqual({
      name: "Lion",
      description: "A big cat",
    });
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
    renderSection([text("en", "Lion"), text("de", "Löwe", "Eine Katze")]);
    fireEvent.click(button());

    await waitFor(() => expect(names().de).toBe("de-name"));
    expect(current.animaltext[1].animalDescription).toBe("Eine Katze");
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
