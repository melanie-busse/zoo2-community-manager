"use client";

import React from "react";
import { useTranslations } from "next-intl";

import * as Styles from "./ContestDetailView.styles";

export interface ContestResult {
  pieces: string;
  place: string;
}

interface ContestResultFieldsProps {
  value: ContestResult;
  onChange: (value: ContestResult) => void;
  onSave: () => void;
  isSaving: boolean;
}

/** Whole numbers from 0, or empty while typing */
const PIECES_PATTERN = /^\d*$/;
/** Whole numbers from 1, or empty while typing */
const PLACE_PATTERN = /^([1-9]\d*)?$/;

export default function ContestResultFields({
  value,
  onChange,
  onSave,
  isSaving,
}: ContestResultFieldsProps) {
  const t = useTranslations("contest");
  const tCommon = useTranslations("common");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave();
  };

  const handleChange =
    (field: keyof ContestResult, pattern: RegExp) => (e: React.ChangeEvent<HTMLInputElement>) => {
      if (pattern.test(e.target.value)) {
        onChange({ ...value, [field]: e.target.value });
      }
    };

  return (
    <Styles.ResultFields onSubmit={handleSubmit}>
      <Styles.ResultField>
        <label htmlFor="contest-result-pieces">{t("contestOverview.details.result")}</label>
        <div>
          <Styles.ResultInput
            id="contest-result-pieces"
            type="number"
            inputMode="numeric"
            required
            disabled={isSaving}
            min={0}
            step={1}
            value={value.pieces}
            onChange={handleChange("pieces", PIECES_PATTERN)}
          />
          <span>{t("contestOverview.details.pieces")}</span>
        </div>
      </Styles.ResultField>

      <Styles.ResultField>
        <label htmlFor="contest-result-place">{t("contestOverview.details.place")}</label>
        <div>
          <Styles.ResultInput
            id="contest-result-place"
            type="number"
            inputMode="numeric"
            required
            disabled={isSaving}
            min={1}
            step={1}
            value={value.place}
            onChange={handleChange("place", PLACE_PATTERN)}
          />
        </div>
      </Styles.ResultField>

      <Styles.SaveButton
        type="submit"
        disabled={isSaving || value.pieces === "" || value.place === ""}
      >
        {tCommon(isSaving ? "saving" : "save")}
      </Styles.SaveButton>
    </Styles.ResultFields>
  );
}
