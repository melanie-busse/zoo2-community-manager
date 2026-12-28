import React from "react";
import { useTranslations } from "next-intl";

import { WikiTable } from "@/components/pages/wiki/_elements/WikiTable";
import WikiIntroText from "@/components/pages/wiki/_elements/WikiIntroText";
import WikiAccordionContentWrapper from "@/components/pages/wiki/_elements/WikiAccordionContentWrapper";
import WikiAccordeon from "@/components/pages/wiki/_elements/WikiAccordeon";
import FormattedNumber from "@/components/ui/Formatted/FormattedNumber";

const MEMBER_RANKS_DATA: [number, number | "MAX", number][] = [
  [1, 500, 0],
  [2, 1000, 500],
  [3, 1500, 1500],
  [4, 2500, 3000],
  [5, 3000, 5500],
  [6, 4000, 8500],
  [7, 6000, 12500],
  [8, 8000, 18500],
  [9, 10000, 26500],
  [10, 20000, 36500],
  [11, 40000, 56500],
  [12, 60000, 96500],
  [13, 80000, 156500],
  [14, 100000, 236500],
  [15, 110000, 336500],
  [16, 120000, 446500],
  [17, 130000, 566500],
  [18, 140000, 696500],
  [19, 150000, 836500],
  [20, "MAX", 985500],
];

export default function ClubRank() {
  const t = useTranslations("wiki_club");
  const rankTitles = t.raw("rank_titles") as string[];

  return (
    <WikiAccordeon title={t("rank_title")} image={"/images/wiki/memberrank.png"}>
      <WikiAccordionContentWrapper>
        <WikiIntroText>{t("rank_body")}</WikiIntroText>

        <WikiTable>
          <thead>
            <tr>
              <th>{t("rank_col_rank")}</th>
              <th>{t("rank_col_title")}</th>
              <th>{t("rank_col_points")}</th>
              <th>{t("rank_col_cumulative")}</th>
            </tr>
          </thead>
          <tbody>
            {MEMBER_RANKS_DATA.map(([rank, points, cumulative], i) => (
              <tr key={rank}>
                <td>{rank}</td>
                <td>{rankTitles[i] ?? ""}</td>
                <td>{points === "MAX" ? points : <FormattedNumber value={points} />}</td>
                <td>
                  <FormattedNumber value={cumulative} />
                </td>
              </tr>
            ))}
          </tbody>
        </WikiTable>
      </WikiAccordionContentWrapper>
    </WikiAccordeon>
  );
}
