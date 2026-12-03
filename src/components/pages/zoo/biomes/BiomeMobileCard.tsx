"use client";

import React from "react";
import styled from "styled-components";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { Name } from "@/components/elements/Name/Name";
import PriceBadge from "@/components/ui/badges/PriceBadge";
import GameBadge from "@/components/ui/badges/GameBadge";
import ActionGroupBadge from "@/components/ui/badges/ActionGroupBadge";
import CardContainer from "@/components/page-structure/Card/CardContainer";
import CardHeaderRow from "@/components/page-structure/Card/CardHeaderRow";
import CardDivider from "@/components/page-structure/Card/CardDevider";
import CardStatsRow from "@/components/page-structure/Card/CardStatsRow";
import { CardIconsRow } from "@/components/page-structure/Card/CardIconsRow";
import type { BiomeItem } from "@/store/useBiomeStore";

interface BiomeMobileCardProps {
  biome: BiomeItem;
  isAdmin: boolean;
  onDelete: (id: number) => void;
}

export default function BiomeMobileCard({ biome, isAdmin, onDelete }: BiomeMobileCardProps) {
  const t = useTranslations("biome");
  const router = useRouter();

  const name = biome.biomestext[0]?.biomeName ?? biome.identifier;
  const badgeType: "Zoodollar" | "Diamond" =
    biome.priceType?.name === "Diamond" ? "Diamond" : "Zoodollar";

  return (
    <CardContainer onClick={() => router.push(`/zoo/biomes/${biome.id}`)}>
      <CardHeaderRow>
        <Name>{name}</Name>
        {isAdmin && (
          <ActionGroupBadge
            id={biome.id}
            onEdit={() => router.push(`/zoo/biomes/${biome.id}/edit`)}
            onDelete={() => onDelete(biome.id)}
          />
        )}
      </CardHeaderRow>

      <CardDivider />

      <CardStatsRow>
        <CardIconsRow>
          <GameBadge
            image={{ name, alt: name, path: `/images/biomes/${biome.identifier}/area.webp` }}
            size={50}
          />
          <PriceColumn>
            <PriceLine>
              <span>{t("price")}</span>
              {biome.price != null ? <PriceBadge value={biome.price} type={badgeType} /> : "—"}
            </PriceLine>
            <PriceLine>
              <span>{t("expansion_cost")}</span>
              {biome.expansionsCost != null ? (
                <PriceBadge value={biome.expansionsCost} type={badgeType} />
              ) : (
                "—"
              )}
            </PriceLine>
          </PriceColumn>
        </CardIconsRow>
      </CardStatsRow>
    </CardContainer>
  );
}

const PriceColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(1)};
  flex: 1;
  margin-left: ${({ theme }) => theme.spacing(2)};
`;

const PriceLine = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
`;
