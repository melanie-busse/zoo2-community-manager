import React from "react";
import { useTranslations } from "next-intl";

import WikiAccordeon from "@/components/pages/wiki/_elements/WikiAccordeon";
import WikiIntroText from "@/components/pages/wiki/_elements/WikiIntroText";
import WikiAccordionContentWrapper from "@/components/pages/wiki/_elements/WikiAccordionContentWrapper";
import WikiTableWrapper from "@/components/pages/wiki/_elements/WikiTableWrapper";
import { WikiTable } from "@/components/pages/wiki/_elements/WikiTable";

type Tier = "bronze" | "silver" | "gold" | "platinum";

interface MembershipCost {
  tier: Tier;
  days: number;
  startup: number;
  extend: number;
  stamps: number | null;
  costPerStamp: number | null;
}

// Costs in diamonds; tier names and durations are translated via wiki_academy.tiers / duration_days.
const MEMBERSHIP_COSTS: MembershipCost[] = [
  { tier: "bronze", days: 1, startup: 0, extend: 8, stamps: null, costPerStamp: null },
  { tier: "bronze", days: 7, startup: 0, extend: 32, stamps: null, costPerStamp: null },
  { tier: "bronze", days: 30, startup: 79, extend: 55, stamps: 1, costPerStamp: 55 },
  { tier: "silver", days: 1, startup: 0, extend: 22, stamps: null, costPerStamp: null },
  { tier: "silver", days: 7, startup: 0, extend: 90, stamps: 1, costPerStamp: 90 },
  { tier: "silver", days: 30, startup: 224, extend: 171, stamps: 3, costPerStamp: 57 },
  { tier: "gold", days: 1, startup: 0, extend: 33, stamps: null, costPerStamp: null },
  { tier: "gold", days: 7, startup: 0, extend: 147, stamps: 3, costPerStamp: 49 },
  { tier: "gold", days: 30, startup: 336, extend: 287, stamps: 5, costPerStamp: 57 },
  { tier: "platinum", days: 1, startup: 0, extend: 49, stamps: 1, costPerStamp: 49 },
  { tier: "platinum", days: 7, startup: 0, extend: 209, stamps: 4, costPerStamp: 52 },
  { tier: "platinum", days: 30, startup: 499, extend: 367, stamps: 7, costPerStamp: 52 },
];

const diamonds = (value: number | null) => (value === null ? "—" : `${value} 💎`);

export default function AcademyStamps() {
  const t = useTranslations("wiki_academy");

  return (
    <WikiAccordeon title={t("stamps_title")} image={"/images/wiki/academy_stamp.png"}>
      <WikiAccordionContentWrapper>
        <WikiIntroText>{t("stamps_body")}</WikiIntroText>
      </WikiAccordionContentWrapper>

      <WikiTableWrapper>
        <WikiTable>
          <thead>
            <tr>
              <th>{t("col_membership")}</th>
              <th>{t("col_duration")}</th>
              <th>{t("col_startup")}</th>
              <th>{t("col_extend")}</th>
              <th>{t("col_stamps")}</th>
              <th>{t("col_cost_per_stamp")}</th>
            </tr>
          </thead>
          <tbody>
            {MEMBERSHIP_COSTS.map((row) => (
              <tr key={`${row.tier}-${row.days}`}>
                <td>{t(`tiers.${row.tier}`)}</td>
                <td>{t("duration_days", { count: row.days })}</td>
                <td>{diamonds(row.startup)}</td>
                <td>{diamonds(row.extend)}</td>
                <td>{row.stamps ?? "—"}</td>
                <td>{diamonds(row.costPerStamp)}</td>
              </tr>
            ))}
          </tbody>
        </WikiTable>
      </WikiTableWrapper>
    </WikiAccordeon>
  );
}
