"use client";

import React from "react";
import { useTranslations } from "next-intl";

import TranslationSection from "@/components/ui/form/sections/TranslationSection";

interface AnimalText {
  languageCode: string;
  animalName: string;
  animalDescription: string;
}

interface AnimalTranslationSectionProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  dbLanguages: Array<{ code: string; name: string }>;
}

export default function AnimalTranslationSection({
  formData,
  setFormData,
  dbLanguages,
}: AnimalTranslationSectionProps) {
  const t = useTranslations("animal");

  return (
    <TranslationSection<AnimalText>
      title={t("translationSection.title")}
      languageLabel={t("translationSection.fields.language")}
      fields={[
        { key: "animalName", label: t("translationSection.fields.name"), $flex: 0.7 },
        {
          key: "animalDescription",
          label: t("translationSection.fields.description"),
          type: "textarea",
          placeholder: t("translationSection.fields.descriptionPlaceholder"),
        },
      ]}
      emptyText={{ animalName: "", animalDescription: "" }}
      texts={formData?.animaltext ?? []}
      setTexts={(update) =>
        setFormData((prev: any) => ({ ...prev, animaltext: update(prev.animaltext ?? []) }))
      }
      dbLanguages={dbLanguages}
    />
  );
}
