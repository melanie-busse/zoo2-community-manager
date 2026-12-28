import React from "react";
import { useTranslations } from "next-intl";

import { WikiTable } from "@/components/pages/wiki/_elements/WikiTable";
import WikiIntroText from "@/components/pages/wiki/_elements/WikiIntroText";
import WikiAccordionContentWrapper from "@/components/pages/wiki/_elements/WikiAccordionContentWrapper";
import WikiAccordeon from "@/components/pages/wiki/_elements/WikiAccordeon";
import FormattedNumber from "@/components/ui/Formatted/FormattedNumber";

const CLUB_LEVELS: [number, number, number | "MAX"][] = [
  [1, 5, 5000],
  [2, 7, 7500],
  [3, 8, 10000],
  [4, 10, 12500],
  [5, 13, 15000],
  [6, 15, 17500],
  [7, 16, 20000],
  [8, 18, 22500],
  [9, 18, 25000],
  [10, 18, 47500],
  [11, 18, 59500],
  [12, 18, 72500],
  [13, 18, 86500],
  [14, 18, 101500],
  [15, 18, 117500],
  [16, 18, 134500],
  [17, 18, 152500],
  [18, 18, 171500],
  [19, 18, 191500],
  [20, 18, "MAX"],
];

export default function ClubLevel() {
  const t = useTranslations("wiki_club");

  return (
    <WikiAccordeon title={t("club_level_title")} image={"/images/wiki/clublevel.png"}>
      <WikiAccordionContentWrapper>
        <WikiIntroText>{t("club_level_body")}</WikiIntroText>

        <WikiTable>
          <thead>
            <tr>
              <th>{t("club_level_col_level")}</th>
              <th>{t("club_level_col_members")}</th>
              <th>{t("club_level_col_xp")}</th>
            </tr>
          </thead>
          <tbody>
            {CLUB_LEVELS.map(([level, members, xp]) => (
              <tr key={level}>
                <td>{level}</td>
                <td>{members}</td>
                <td>{xp === "MAX" ? xp : <FormattedNumber value={xp} />}</td>
              </tr>
            ))}
          </tbody>
        </WikiTable>
      </WikiAccordionContentWrapper>
    </WikiAccordeon>
  );
}
