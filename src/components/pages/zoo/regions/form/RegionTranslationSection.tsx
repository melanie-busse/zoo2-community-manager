"use client";

import React from "react";
import { useTranslations } from "next-intl";

import TranslationSection from "@/components/ui/form/sections/TranslationSection";

interface RegionText {
  languageCode: string;
  name: string;
  description: string;
}

interface RegionTranslationSectionProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  dbLanguages: Array<{ code: string; name: string }>;
}

export default function RegionTranslationSection({
  formData,
  setFormData,
  dbLanguages,
}: RegionTranslationSectionProps) {
  const t = useTranslations("region");

  return (
    <TranslationSection<RegionText>
      title={t("form.translations")}
      languageLabel={t("form.language")}
      fields={[{ key: "name", label: t("name") }]}
      emptyText={{ name: "", description: "" }}
      texts={formData?.regionTexts ?? []}
      setTexts={(update) =>
        setFormData((prev: any) => ({ ...prev, regionTexts: update(prev.regionTexts ?? []) }))
      }
      dbLanguages={dbLanguages}
    />
  );
}
