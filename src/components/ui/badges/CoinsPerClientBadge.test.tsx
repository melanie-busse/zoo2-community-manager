import React from "react";
import { describe, test, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "styled-components";
import { theme } from "@/styles/theme";
import CoinsPerClientBadge from "./CoinsPerClientBadge";

import da from "../../../../messages/da/shop.json";
import de from "../../../../messages/de/shop.json";
import en from "../../../../messages/en/shop.json";
import es from "../../../../messages/es/shop.json";
import fr from "../../../../messages/fr/shop.json";
import nl from "../../../../messages/nl/shop.json";

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

describe("CoinsPerClientBadge", () => {
  test.each([
    ["da", da, "Kunde"],
    ["de", de, "Kunde"],
    ["en", en, "Customer"],
    ["es", es, "Cliente"],
    ["fr", fr, "Client"],
    ["nl", nl, "Klant"],
  ])("%s: zeigt Anzahl, Zoodollar-Icon und Kunde in dieser Reihenfolge", (locale, shop, client) => {
    const { container } = render(
      <NextIntlClientProvider locale={locale} messages={{ shop }}>
        <ThemeProvider theme={theme}>
          <CoinsPerClientBadge value={3} />
        </ThemeProvider>
      </NextIntlClientProvider>,
    );

    const icon = screen.getByAltText("Zoodollar");
    const label = screen.getByText(`/ ${client}`);
    expect(container.textContent).toBe(`3/ ${client}`);
    expect(screen.getByText("3").compareDocumentPosition(icon)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(icon.compareDocumentPosition(label)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  test("ohne Wert wird nur die Einheit angezeigt", () => {
    const { container } = render(
      <NextIntlClientProvider locale="de" messages={{ shop: de }}>
        <ThemeProvider theme={theme}>
          <CoinsPerClientBadge />
        </ThemeProvider>
      </NextIntlClientProvider>,
    );

    expect(screen.getByAltText("Zoodollar")).toBeInTheDocument();
    expect(container.textContent).toBe("/ Kunde");
  });
});
