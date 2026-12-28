"use client";

import React, { useState } from "react";
import styled, { keyframes } from "styled-components";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";

import InfoAccordion from "@/components/page-structure/Elements/InfoAccordion";
import DynamicRowInput from "@/components/ui/form/DynamicRowInput";
import SectionColumn from "@/components/ui/form/styling/SectionColumn";
import { FLAG_MAP } from "@/constants/languages";
import { translateAnimalTextOnClient } from "@/service/frontend/Translation";
import { confirmDeleteDialog } from "@/utils/alerts";

interface TranslationSectionProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  dbLanguages: Array<{ code: string; name: string }>;
}

export default function AnimalTranslationSection({
  formData,
  setFormData,
  dbLanguages,
}: TranslationSectionProps) {
  const tAnimals = useTranslations("animal");
  const tCommon = useTranslations("common");
  const tUser = useTranslations("user");
  const [isTranslating, setIsTranslating] = useState(false);

  const currentTexts = Array.isArray(formData?.animaltext) ? formData.animaltext : [];

  const languageOptions = Array.isArray(dbLanguages)
    ? dbLanguages.map((lang) => ({
        value: lang.code,
        label: lang.name,
        // Nutzt die neue, zentralisierte Flag-Map
        icon: FLAG_MAP[lang.code] || "fi-un",
      }))
    : [];

  const rows = currentTexts.map((t: any, index: number) => ({
    id: t.languageCode || String(index),
    languageCode: t.languageCode || "",
    animalName: t.animalName || "",
    animalDescription: t.animalDescription || "",
  }));

  const onAdd = () => {
    const usedCodes = currentTexts.map((t: any) => t.languageCode);
    const nextAvailable = languageOptions.find((opt) => !usedCodes.includes(opt.value));

    if (nextAvailable) {
      setFormData((prev: any) => ({
        ...prev,
        animaltext: [
          ...(Array.isArray(prev.animaltext) ? prev.animaltext : []),
          {
            languageCode: nextAvailable.value,
            animalName: "",
            animalDescription: "",
          },
        ],
      }));
    }
  };

  const onRemove = (id: number | string) => {
    setFormData((prev: any) => ({
      ...prev,
      animaltext: prev.animaltext.filter((t: any) => t.languageCode !== id),
    }));
  };

  const onChange = (id: number | string, field: string, val: string) => {
    setFormData((prev: any) => ({
      ...prev,
      animaltext: prev.animaltext.map((t: any) =>
        t.languageCode === id ? { ...t, [field]: val } : t,
      ),
    }));
  };

  const english = currentTexts.find((t: any) => t.languageCode === "en");
  const englishName = english?.animalName?.trim() ?? "";
  const englishDescription = english?.animalDescription?.trim() ?? "";

  const handleTranslate = async () => {
    // Without an English description only the names are replaced
    const languagesWithText = currentTexts
      .filter(
        (t: any) =>
          t.languageCode !== "en" &&
          (t.animalName?.trim() || (englishDescription && t.animalDescription?.trim())),
      )
      .map((t: any) => t.languageCode.toUpperCase());

    if (languagesWithText.length > 0) {
      const confirmed = await confirmDeleteDialog({
        title: tAnimals("translationSection.deepl.confirmTitle"),
        text: tAnimals("translationSection.deepl.confirmText", {
          languages: languagesWithText.join(", "),
        }),
        confirmButtonText: tAnimals("translationSection.deepl.confirmButton"),
        cancelButtonText: tCommon("messages.cancel"),
      });
      if (!confirmed) return;
    }

    setIsTranslating(true);
    try {
      const translations = await translateAnimalTextOnClient(englishName, englishDescription);
      setFormData((prev: any) => {
        const texts = [...(Array.isArray(prev.animaltext) ? prev.animaltext : [])];
        for (const { languageCode, name, description } of translations) {
          const index = texts.findIndex((t: any) => t.languageCode === languageCode);
          if (index === -1) {
            texts.push({ languageCode, animalName: name, animalDescription: description });
          } else {
            texts[index] = {
              ...texts[index],
              animalName: name,
              animalDescription: description || texts[index].animalDescription,
            };
          }
        }
        return { ...prev, animaltext: texts };
      });
      toast.success(tAnimals("translationSection.deepl.success"));
    } catch (error: any) {
      if (error.code === "MayorReadonly") {
        toast.info(tUser("mayor_readonly_notice"));
      } else {
        toast.error(tAnimals(`translationSection.deepl.errors.${error.code}`));
      }
    } finally {
      setIsTranslating(false);
    }
  };

  const allLanguagesUsed =
    languageOptions.length > 0 && currentTexts.length >= languageOptions.length;

  return (
    <InfoAccordion
      title={tAnimals("translationSection.title")}
      icon="/images/icons/info.png"
      defaultOpen={true}
    >
      <SectionColumn>
        <TranslateButton
          type="button"
          onClick={handleTranslate}
          disabled={!englishName || isTranslating}
          aria-busy={isTranslating}
        >
          {isTranslating && <Spinner aria-hidden="true" />}
          {isTranslating
            ? tAnimals("translationSection.deepl.translating")
            : tAnimals("translationSection.deepl.button")}
        </TranslateButton>
        {!englishName && <Hint>{tAnimals("translationSection.deepl.missingEnglish")}</Hint>}
        <DynamicRowInput
          rows={rows}
          columns={[
            {
              key: "languageCode",
              label: tAnimals("translationSection.fields.language"),
              type: "select",
              $flex: 0.5,
              options: languageOptions,
            },
            {
              key: "animalName",
              label: tAnimals("translationSection.fields.name"),
              type: "text",
              $flex: 0.7,
              placeholder: tAnimals("translationSection.fields.name"),
            },
            {
              key: "animalDescription",
              label: tAnimals("translationSection.fields.description"),
              type: "textarea",
              $flex: 1.2,
              placeholder: tAnimals("translationSection.fields.descriptionPlaceholder"),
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

const TranslateButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 10px;
  background: #f4f9e9;
  border: 1px solid #88a04d;
  border-radius: 8px;
  color: #5a7024;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background: #e6eedb;
  }

  &:disabled {
    background: #f5f5f5;
    border-color: #ddd;
    color: #999;
    cursor: not-allowed;
  }
`;

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const Spinner = styled.span`
  width: 14px;
  height: 14px;
  border: 2px solid #ddd;
  border-top-color: #88a04d;
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;
`;

const Hint = styled.p`
  margin: 6px 0 0;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.ui.textMain};
`;
