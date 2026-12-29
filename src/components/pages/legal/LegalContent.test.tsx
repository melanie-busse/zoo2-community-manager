import React from "react";
import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "styled-components";

import Footer from "@/components/page-structure/Footer/Footer";
import { theme } from "@/styles/theme";
import da from "../../../../messages/da/legal.json";
import de from "../../../../messages/de/legal.json";
import en from "../../../../messages/en/legal.json";
import es from "../../../../messages/es/legal.json";
import fr from "../../../../messages/fr/legal.json";
import nl from "../../../../messages/nl/legal.json";
import dePage from "../../../../messages/de/page.json";
import LegalContent from "./LegalContent";

const contact = {
  name: "Melanie Busse",
  street: "Teststraße 1",
  city: "12345 Teststadt",
  email: "test@example.com",
};
const noContact = { name: "Melanie Busse", street: null, city: null, email: null };

const renderIn = (locale: string, messages: any, ui: React.ReactElement) =>
  render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <ThemeProvider theme={theme}>{ui}</ThemeProvider>
    </NextIntlClientProvider>,
  );

const structure = (legal: any) =>
  ["imprint", "privacy"].flatMap((page) =>
    legal[page].sections.map((s: any) => [
      s.id,
      s.paragraphs?.length ?? 0,
      s.items?.length ?? 0,
    ]),
  );

describe("LegalContent", () => {
  test.each(["imprint", "privacy"] as const)("shows the contact details on %s", (page) => {
    renderIn("de", { legal: de }, <LegalContent page={page} contact={contact} />);

    expect(screen.getByText(/Teststraße 1/)).toHaveTextContent("12345 Teststadt");
    expect(screen.getByRole("link", { name: "test@example.com" })).toHaveAttribute(
      "href",
      "mailto:test@example.com",
    );
  });

  test.each([
    ["de", de, "Deutschland"],
    ["en", en, "Germany"],
    ["da", da, "Tyskland"],
    ["nl", nl, "Duitsland"],
    ["es", es, "Alemania"],
    ["fr", fr, "Allemagne"],
  ])("shows the country in the language %s", (locale, legal, country) => {
    renderIn(locale, { legal }, <LegalContent page="imprint" contact={contact} />);

    expect(screen.getByText(/Teststraße 1/)).toHaveTextContent(`12345 Teststadt${country}`);
  });

  test("shows placeholders when the contact details are not configured", () => {
    renderIn("de", { legal: de }, <LegalContent page="imprint" contact={noContact} />);

    const address = screen.getByText(/Melanie Busse/);
    expect(address).toHaveTextContent(de.contact.street_missing);
    expect(address).toHaveTextContent(de.contact.city_missing);
    expect(address).toHaveTextContent(de.contact.email_missing);
  });

  test("points to the binding German version only in translations", () => {
    const { unmount } = renderIn(
      "en",
      { legal: en },
      <LegalContent page="imprint" contact={contact} />,
    );
    expect(screen.getByText(en.binding_note)).toBeInTheDocument();
    unmount();

    renderIn("de", { legal: de }, <LegalContent page="imprint" contact={contact} />);
    expect(screen.queryByText(de.binding_note)).not.toBeInTheDocument();
  });

  test.each(Object.entries({ da, en, es, fr, nl }))(
    "%s has the same sections as the German version",
    (_locale, legal) => {
      expect(structure(legal)).toEqual(structure(de));
    },
  );
});

describe("Footer", () => {
  test("links to both legal pages in the current language", () => {
    renderIn("de", { page: dePage }, <Footer />);

    expect(screen.getByRole("link", { name: "Impressum" })).toHaveAttribute(
      "href",
      "/de/impressum",
    );
    expect(screen.getByRole("link", { name: "Datenschutz" })).toHaveAttribute(
      "href",
      "/de/datenschutz",
    );
  });
});
