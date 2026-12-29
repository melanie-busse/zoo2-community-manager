"use client";

import React from "react";
import { useTranslations } from "next-intl";

import TranslationSection from "@/components/ui/form/sections/TranslationSection";

interface NpcText {
  languageCode: string;
  name: string;
  description: string;
}

interface NpcTranslationSectionProps {
  texts: NpcText[];
  setTexts: React.Dispatch<React.SetStateAction<NpcText[]>>;
  dbLanguages: Array<{ code: string; name: string }>;
}

export default function NpcTranslationSection({
  texts,
  setTexts,
  dbLanguages,
}: NpcTranslationSectionProps) {
  const t = useTranslations("npc");

  return (
    <TranslationSection
      title={t("form.translations")}
      languageLabel={t("form.language")}
      fields={[
        { key: "name", label: t("name"), $flex: 0.7 },
        { key: "description", label: t("form.description"), type: "textarea" },
      ]}
      emptyText={{ name: "", description: "" }}
      texts={texts}
      setTexts={setTexts}
      dbLanguages={dbLanguages}
    />
  );
}
