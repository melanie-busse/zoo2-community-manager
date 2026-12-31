"use client";

import React from "react";
import { useTranslations } from "next-intl";

import FormattedNumber from "@/components/ui/Formatted/FormattedNumber";
import { ContestResultInput } from "@/types/contest";
import * as Styles from "./ContestOverview.styles";

export default function ContestResultInfo({ result }: { result: ContestResultInput }) {
  const t = useTranslations("contest");

  return (
    <Styles.ResultInfo>
      <span>
        {t("contestOverview.details.result")}{" "}
        <strong>
          <FormattedNumber value={result.pieces} /> {t("contestOverview.details.pieces")}
        </strong>
      </span>
      <span>
        {t("contestOverview.details.place")}{" "}
        <strong>
          <FormattedNumber value={result.place} />
        </strong>
      </span>
    </Styles.ResultInfo>
  );
}
