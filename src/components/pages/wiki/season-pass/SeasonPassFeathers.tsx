import React from "react";
import { useFormatter, useTranslations } from "next-intl";

import WikiAccordeon from "@/components/pages/wiki/_elements/WikiAccordeon";
import WikiIntroText from "@/components/pages/wiki/_elements/WikiIntroText";
import WikiAccordionContentWrapper from "@/components/pages/wiki/_elements/WikiAccordionContentWrapper";
import WikiTableWrapper from "@/components/pages/wiki/_elements/WikiTableWrapper";
import { WikiTable } from "@/components/pages/wiki/_elements/WikiTable";

// Bundle names are translated via wiki_seasonpass.feathers_sizes; cost is in diamonds.
const FEATHER_BUNDLES = [
  { size: "small", feathers: 200, cost: 19 },
  { size: "medium", feathers: 2000, cost: 99 },
  { size: "large", feathers: 5000, cost: 199 },
] as const;

export default function SeasonPassFeathers() {
  const t = useTranslations("wiki_seasonpass");
  const format = useFormatter();

  return (
    <WikiAccordeon title={t("feathers_title")} image={"/images/wiki/feather.webp"}>
      <WikiAccordionContentWrapper>
        <WikiIntroText>{t("feathers_body")}</WikiIntroText>
      </WikiAccordionContentWrapper>

      <WikiTableWrapper>
        <WikiTable>
          <thead>
            <tr>
              <th>{t("feathers_col_bundle")}</th>
              <th>{t("feathers_col_feathers")}</th>
              <th>{t("feathers_col_cost")}</th>
            </tr>
          </thead>
          <tbody>
            {FEATHER_BUNDLES.map(({ size, feathers, cost }) => (
              <tr key={size}>
                <td>{t(`feathers_sizes.${size}`)}</td>
                <td>{format.number(feathers)}</td>
                <td>{format.number(cost)} 💎</td>
              </tr>
            ))}
          </tbody>
        </WikiTable>
      </WikiTableWrapper>
    </WikiAccordeon>
  );
}
