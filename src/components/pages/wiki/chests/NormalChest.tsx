import { useTranslations } from "next-intl";
import React from "react";

import WikiAccordeon from "../_elements/WikiAccordeon";
import WikiAccordionContentWrapper from "@/components/pages/wiki/_elements/WikiAccordionContentWrapper";
import WikiIntroText from "@/components/pages/wiki/_elements/WikiIntroText";
import WikiInfoGrid from "@/components/pages/wiki/_elements/WikiInfoGrid";
import WikiInfoCard from "@/components/pages/wiki/_elements/WikiInfoCard";
import WikiTitelParagraph from "@/components/pages/wiki/_elements/WikiTitelParagraph";
import { WikiTable } from "@/components/pages/wiki/_elements/WikiTable";
import CurrencyBadge from "@/components/ui/badges/CurrencyBadge";

const COST_LEVELS: [number, number][] = [
  [1, 250],
  [5, 1250],
  [10, 2500],
  [15, 3750],
  [20, 5000],
  [25, 6250],
  [30, 7500],
  [35, 8750],
  [40, 10000],
  [45, 11250],
  [50, 12500],
  [55, 13750],
  [60, 15000],
  [65, 16250],
  [70, 17500],
];

export default function NormalChest() {
  const t = useTranslations("wiki_chests.normal");
  const tChest = useTranslations("wiki_chests");

  return (
    <WikiAccordeon title={t("title")} image={"/images/wiki/normal_chest.jpg"}>
      <WikiAccordionContentWrapper>
        <WikiIntroText>{t("intro")}</WikiIntroText>

        <WikiInfoGrid>
          <WikiInfoCard label={tChest("limit")} value={`📦 Max. 100 ${tChest("chests")}`} />
        </WikiInfoGrid>

        <WikiTitelParagraph title={t("cost_title")} paragraph={t("cost_body")}>
          <WikiTable>
            <thead>
              <tr>
                <th>{t("cost_col_level")}</th>
                <th>{t("cost_col_cost")}</th>
              </tr>
            </thead>
            <tbody>
              {COST_LEVELS.map(([level, cost]) => (
                <tr key={level}>
                  <td>{level}</td>
                  <td>
                    <CurrencyBadge value={cost} type="Zoodollar" />
                  </td>
                </tr>
              ))}
            </tbody>
          </WikiTable>
        </WikiTitelParagraph>

        <WikiTitelParagraph title={t("contents_title")} paragraph={t("contents_body")} />
        <WikiTitelParagraph title={t("tips_title")} paragraph={t("tips_body")} />
      </WikiAccordionContentWrapper>
    </WikiAccordeon>
  );
}
