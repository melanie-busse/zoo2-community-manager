"use client";

import styled from "styled-components";
import { useLocale, useTranslations } from "next-intl";

import type { LegalContact } from "@/config/legal";
import { WikiBulletList } from "@/components/pages/wiki/_elements/WikiBulletList";
import { routing } from "@/i18n/routing";

interface LegalSection {
  id: string;
  title: string;
  paragraphs?: string[];
  items?: string[];
}

interface LegalContentProps {
  page: "imprint" | "privacy";
  contact: LegalContact;
}

// Sections that show the contact details below their heading
const CONTACT_SECTIONS = ["provider", "controller"];

// Privacy policies of the services named in a section
const SECTION_LINKS: Record<string, string> = {
  hosting: "https://www.strato.de/datenschutz/",
  discord: "https://discord.com/privacy",
  deepl: "https://www.deepl.com/privacy",
};

export default function LegalContent({ page, contact }: LegalContentProps) {
  const t = useTranslations("legal");
  const locale = useLocale();
  const sections = t.raw(`${page}.sections`) as LegalSection[];

  return (
    <Wrapper>
      {locale !== routing.defaultLocale && <Note>{t("binding_note")}</Note>}

      {sections.map(({ id, title, paragraphs = [], items = [] }) => (
        <section key={id}>
          <SectionTitle>{title}</SectionTitle>

          {CONTACT_SECTIONS.includes(id) && (
            <Address>
              {contact.name}
              <br />
              {contact.street ?? t("contact.street_missing")}
              <br />
              {contact.city ?? t("contact.city_missing")}
              <br />
              {t("contact.country")}
              <br />
              {t("contact.email")}:{" "}
              {contact.email ? (
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              ) : (
                t("contact.email_missing")
              )}
            </Address>
          )}

          {paragraphs.map((paragraph) => (
            <Text key={paragraph}>{paragraph}</Text>
          ))}

          {items.length > 0 && (
            <WikiBulletList>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </WikiBulletList>
          )}

          {SECTION_LINKS[id] && (
            <Text>
              {t("more_information")}:{" "}
              <a href={SECTION_LINKS[id]} target="_blank" rel="noopener noreferrer">
                {SECTION_LINKS[id]}
              </a>
            </Text>
          )}
        </section>
      ))}

      <Text>{t("updated")}</Text>
    </Wrapper>
  );
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(4)};
  width: 100%;
  color: ${({ theme }) => theme.colors.ui.textMain};
  overflow-wrap: anywhere;

  a {
    color: ${({ theme }) => theme.colors.primary["600"]};
    text-decoration: underline;
  }
`;

const SectionTitle = styled.h2`
  margin: 0 0 ${({ theme }) => theme.spacing(1)};
  font-size: 1.25rem;
  color: ${({ theme }) => theme.colors.primary["700"]};
`;

const Text = styled.p`
  margin: 0 0 ${({ theme }) => theme.spacing(1)};
  font-size: 1rem;
  line-height: 1.6;
`;

const Note = styled(Text)`
  font-style: italic;
`;

const Address = styled.address`
  margin-bottom: ${({ theme }) => theme.spacing(1)};
  font-style: normal;
  line-height: 1.6;
`;
