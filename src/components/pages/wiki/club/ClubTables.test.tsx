import React from "react";
import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "styled-components";

import { theme } from "@/styles/theme";
import messages from "../../../../../messages/de/wiki_club.json";
import ClubLevel from "./ClubLevel";
import ClubRank from "./ClubRank";

vi.mock("@/components/pages/wiki/_elements/WikiAccordeon", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const renderIn = (locale: string, ui: React.ReactElement) =>
  render(
    <NextIntlClientProvider locale={locale} messages={{ wiki_club: messages }}>
      <ThemeProvider theme={theme}>{ui}</ThemeProvider>
    </NextIntlClientProvider>,
  );

const lastRowCells = () => {
  const rows = screen.getAllByRole("row");
  return Array.from(rows[rows.length - 1].querySelectorAll("td")).map((td) => td.textContent);
};

describe("club wiki tables", () => {
  test.each([
    ["de", "191.500", "985.500"],
    ["da", "191.500", "985.500"],
    ["nl", "191.500", "985.500"],
    ["es", "191.500", "985.500"],
    ["en", "191,500", "985,500"],
    ["fr", "191\u202f500", "985\u202f500"],
  ])("uses the thousands separator of %s", (locale, xp, cumulative) => {
    const { container, unmount } = renderIn(locale, <ClubLevel />);
    expect(container.querySelectorAll("tbody tr")[18].lastChild?.textContent).toBe(xp);
    unmount();

    renderIn(locale, <ClubRank />);
    expect(lastRowCells()[3]).toBe(cumulative);
  });

  test("keeps MAX for the highest level and rank", () => {
    const { unmount } = renderIn("de", <ClubLevel />);
    expect(lastRowCells()).toEqual(["20", "18", "MAX"]);
    unmount();

    renderIn("de", <ClubRank />);
    expect(lastRowCells()[2]).toBe("MAX");
  });
});
