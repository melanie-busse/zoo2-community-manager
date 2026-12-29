"use client";

import React from "react";
import { useTranslations } from "next-intl";

import TranslationSection from "@/components/ui/form/sections/TranslationSection";

interface SpecialCoatText {
  languageCode: string;
  name: string;
  color: string;
}

interface SpecialCoatTranslationSectionProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  dbLanguages: Array<{ code: string; name: string }>;
}

export default function SpecialCoatTranslationSection({
  formData,
  setFormData,
  dbLanguages,
}: SpecialCoatTranslationSectionProps) {
  const t = useTranslations("specialCoat");

  return (
    <TranslationSection<SpecialCoatText>
      title={t("form.translationSection.title")}
      icon="/images/icons/globus.png"
      languageLabel={t("form.translationSection.fields.language")}
      fields={[
        {
          key: "name",
          label: t("form.translationSection.fields.name"),
          $flex: 0.8,
          placeholder: t("form.translationSection.fields.NamePlaceholder"),
        },
        {
          key: "color",
          label: t("form.translationSection.fields.color"),
          $flex: 0.8,
          placeholder: t("form.translationSection.fields.ColorPlaceholder"),
        },
      ]}
      emptyText={{ name: "", color: "" }}
      texts={formData?.texts ?? []}
      setTexts={(update) =>
        setFormData((prev: any) => ({ ...prev, texts: update(prev.texts ?? []) }))
      }
      dbLanguages={dbLanguages}
    />
  );
}
