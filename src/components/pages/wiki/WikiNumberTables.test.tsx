import React from "react";
import { describe, expect, test, vi } from "vitest";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "styled-components";

import { theme } from "@/styles/theme";
import wikiChests from "../../../../messages/de/wiki_chests.json";
import wikiContest from "../../../../messages/de/wiki_contest.json";
import NormalChest from "./chests/NormalChest";
import ContestPrice from "./contest/ContestPrice";

vi.mock("@/components/pages/wiki/_elements/WikiAccordeon", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => <span data-src={src} title={alt} />,
}));

const renderCells = (locale: string, ui: React.ReactElement) => {
  const { container } = render(
    <NextIntlClientProvider
      locale={locale}
      messages={{ wiki_chests: wikiChests, wiki_contest: wikiContest }}
    >
      <ThemeProvider theme={theme}>{ui}</ThemeProvider>
    </NextIntlClientProvider>,
  );
  return Array.from(container.querySelectorAll("tbody td")).map((td) => td.textContent);
};

describe("wiki tables with numbers", () => {
  test.each([
    ["de", "17.500", "10.000"],
    ["en", "17,500", "10,000"],
    ["fr", "17\u202f500", "10\u202f000"],
  ])("uses the thousands separator of %s", (locale, chestCost, contestExp) => {
    const chestCells = renderCells(locale, <NormalChest />);
    expect(chestCells[chestCells.length - 1]).toBe(chestCost);
    expect(renderCells(locale, <ContestPrice />)[1]).toBe(contestExp);
  });
});
