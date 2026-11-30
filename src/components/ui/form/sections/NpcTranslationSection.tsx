"use client";

import React from "react";
import { useTranslations } from "next-intl";

import InfoAccordion from "@/components/page-structure/Elements/InfoAccordion";
import DynamicRowInput from "@/components/ui/form/DynamicRowInput";
import SectionColumn from "@/components/ui/form/styling/SectionColumn";
import { FLAG_MAP } from "@/constants/languages";

interface NpcTranslationSectionProps {
  texts: { languageCode: string; name: string; description: string }[];
  setTexts: React.Dispatch<React.SetStateAction<{ languageCode: string; name: string; description: string }[]>>;
  dbLanguages: Array<{ code: string; name: string }>;
}

export default function NpcTranslationSection({
  texts,
  setTexts,
  dbLanguages,
}: NpcTranslationSectionProps) {
  const t = useTranslations("npc");

  const languageOptions = dbLanguages.map((lang) => ({
    value: lang.code,
    label: lang.name,
    icon: FLAG_MAP[lang.code] || "fi-un",
  }));

  const rows = texts.map((tx) => ({
    id: tx.languageCode,
    languageCode: tx.languageCode,
    name: tx.name,
    description: tx.description,
  }));

  const onAdd = () => {
    const usedCodes = texts.map((tx) => tx.languageCode);
    const next = languageOptions.find((opt) => !usedCodes.includes(opt.value));
    if (next) {
      setTexts((prev) => [...prev, { languageCode: next.value, name: "", description: "" }]);
    }
  };

  const onRemove = (id: number | string) => {
    setTexts((prev) => prev.filter((tx) => tx.languageCode !== id));
  };

  const onChange = (id: number | string, field: string, val: string) => {
    setTexts((prev) =>
      prev.map((tx) => (tx.languageCode === id ? { ...tx, [field]: val } : tx)),
    );
  };

  const allLanguagesUsed = languageOptions.length > 0 && texts.length >= languageOptions.length;

  return (
    <InfoAccordion title={t("form.translations")} icon="/images/icons/globus.png" defaultOpen>
      <SectionColumn>
        <DynamicRowInput
          label=""
          rows={rows}
          columns={[
            {
              key: "languageCode",
              label: t("form.language"),
              type: "select",
              $flex: 0.5,
              options: languageOptions,
            },
            {
              key: "name",
              label: t("name"),
              type: "text",
              $flex: 0.7,
              placeholder: t("name"),
            },
            {
              key: "description",
              label: t("form.description"),
              type: "textarea",
              $flex: 1.2,
              placeholder: "",
            },
          ]}
          onAdd={onAdd}
          onRemove={onRemove}
          onChange={onChange}
          disabledAdd={allLanguagesUsed}
        />
      </SectionColumn>
    </InfoAccordion>
  );
}
