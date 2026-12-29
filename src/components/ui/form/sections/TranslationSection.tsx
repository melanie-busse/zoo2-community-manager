"use client";

import React, { useState } from "react";
import styled, { keyframes } from "styled-components";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";

import InfoAccordion from "@/components/page-structure/Elements/InfoAccordion";
import DynamicRowInput from "@/components/ui/form/DynamicRowInput";
import SectionColumn from "@/components/ui/form/styling/SectionColumn";
import { FLAG_MAP } from "@/constants/languages";
import { translateFromEnglishOnClient } from "@/service/frontend/Translation";
import { confirmDeleteDialog } from "@/utils/alerts";

type TextRow = { languageCode: string };

export interface TranslationField<T> {
  key: Exclude<keyof T, "languageCode"> & string;
  label: string;
  type?: "text" | "textarea";
  $flex?: number;
  placeholder?: string;
}

interface TranslationSectionProps<T extends TextRow> {
  title: string;
  icon?: string;
  languageLabel: string;
  /** The first field is the name: without its English text nothing can be translated. */
  fields: TranslationField<T>[];
  /** Values of a new row, including fields that the form keeps but does not show. */
  emptyText: Omit<T, "languageCode">;
  texts: T[];
  setTexts: (update: (prev: T[]) => T[]) => void;
  dbLanguages: Array<{ code: string; name: string }>;
}

const valueOf = <T,>(text: T | undefined, key: keyof T): string =>
  String(text?.[key] ?? "").trim();

/** Rows with one translation per language and a button that fills them from English via DeepL. */
export default function TranslationSection<T extends TextRow>({
  title,
  icon = "/images/icons/info.png",
  languageLabel,
  fields,
  emptyText,
  texts,
  setTexts,
  dbLanguages,
}: TranslationSectionProps<T>) {
  const tCommon = useTranslations("common");
  const tUser = useTranslations("user");
  const [isTranslating, setIsTranslating] = useState(false);

  const languageOptions = (dbLanguages ?? []).map((lang) => ({
    value: lang.code,
    label: lang.name,
    icon: FLAG_MAP[lang.code] || "fi-un",
  }));
  const allLanguagesUsed = languageOptions.length > 0 && texts.length >= languageOptions.length;

  const newRow = (languageCode: string) => ({ ...emptyText, languageCode }) as T;

  const onAdd = () => {
    const usedCodes = texts.map((text) => text.languageCode);
    const next = languageOptions.find((opt) => !usedCodes.includes(opt.value));
    if (next) setTexts((prev) => [...prev, newRow(next.value)]);
  };

  const onRemove = (id: number | string) =>
    setTexts((prev) => prev.filter((text) => text.languageCode !== id));

  const onChange = (id: number | string, field: string, value: string) =>
    setTexts((prev) =>
      prev.map((text) => (text.languageCode === id ? { ...text, [field]: value } : text)),
    );

  const english = texts.find((text) => text.languageCode === "en");
  const hasEnglishName = valueOf(english, fields[0].key) !== "";

  const handleTranslate = async () => {
    // Fields without an English text stay as they are in the other languages
    const keys = fields.map((field) => field.key).filter((key) => valueOf(english, key));

    const languagesWithText = texts
      .filter((text) => text.languageCode !== "en" && keys.some((key) => valueOf(text, key)))
      .map((text) => text.languageCode.toUpperCase());

    if (languagesWithText.length > 0) {
      const confirmed = await confirmDeleteDialog({
        title: tCommon("deepl.confirmTitle"),
        text: tCommon("deepl.confirmText", { languages: languagesWithText.join(", ") }),
        confirmButtonText: tCommon("deepl.confirmButton"),
        cancelButtonText: tCommon("messages.cancel"),
      });
      if (!confirmed) return;
    }

    setIsTranslating(true);
    try {
      const translations = await translateFromEnglishOnClient(
        keys.map((key) => valueOf(english, key)),
      );
      setTexts((prev) => {
        const next = [...prev];
        for (const translation of translations) {
          const { languageCode } = translation;
          const translated = Object.fromEntries(keys.map((key, i) => [key, translation.texts[i]]));
          const index = next.findIndex((text) => text.languageCode === languageCode);
          if (index === -1) {
            next.push({ ...newRow(languageCode), ...translated });
          } else {
            next[index] = { ...next[index], ...translated };
          }
        }
        return next;
      });
      toast.success(tCommon("deepl.success"));
    } catch (error: any) {
      if (error.code === "MayorReadonly") {
        toast.info(tUser("mayor_readonly_notice"));
      } else {
        toast.error(tCommon(`deepl.errors.${error.code}`));
      }
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <InfoAccordion title={title} icon={icon} defaultOpen>
      <SectionColumn>
        <TranslateButton
          type="button"
          onClick={handleTranslate}
          disabled={!hasEnglishName || isTranslating}
          aria-busy={isTranslating}
        >
          {isTranslating && <Spinner aria-hidden="true" />}
          {tCommon(isTranslating ? "deepl.translating" : "deepl.button")}
        </TranslateButton>
        {!hasEnglishName && <Hint>{tCommon("deepl.missingEnglish")}</Hint>}
        <DynamicRowInput
          rows={texts.map((text, index) => ({ ...text, id: text.languageCode || String(index) }))}
          columns={[
            {
              key: "languageCode",
              label: languageLabel,
              type: "select",
              $flex: 0.5,
              options: languageOptions,
            },
            ...fields.map((field) => ({
              ...field,
              type: field.type ?? "text",
              placeholder: field.placeholder ?? field.label,
            })),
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
