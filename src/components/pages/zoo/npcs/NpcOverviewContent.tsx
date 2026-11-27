"use client";

import React, { useEffect } from "react";
import styled from "styled-components";
import { useTranslations } from "next-intl";
import { useNpcStore, type NpcItem } from "@/store/useNpcStore";
import NpcDesktopTable from "./NpcDesktopTable";
import NpcMobileCard from "./NpcMobileCard";
import NpcFilter from "./NpcFilter";
import NpcPagination from "./NpcPagination";
import ResultsInfo from "@/components/elements/Filter/ResultInfo";
import EmptyState from "@/components/elements/EmptyState/EmptyState";

interface Props {
  npcs: NpcItem[];
}

export default function NpcOverviewContent({ npcs }: Props) {
  const t = useTranslations("npc");
  const tCommon = useTranslations("common");

  const setInitialNpcs = useNpcStore((state) => state.setInitialNpcs);
  const currentItems = useNpcStore((state) => state.currentItems);
  const filteredCount = useNpcStore((state) => state.filteredCount);

  useEffect(() => {
    setInitialNpcs(npcs);
  }, [npcs, setInitialNpcs]);

  const hasItems = currentItems.length > 0;

  return (
    <>
      <NpcFilter />
      <ResultsInfo
        currentCount={currentItems.length}
        totalCount={filteredCount}
        unit={t("overview_unit")}
      />
      {hasItems ? (
        <>
          <DesktopView>
            <NpcDesktopTable npcs={currentItems} />
          </DesktopView>
          <MobileCardList>
            {currentItems.map((npc) => (
              <NpcMobileCard key={npc.id} npc={npc} />
            ))}
          </MobileCardList>
        </>
      ) : (
        <EmptyState
          object="npcs"
          title={t("emptyState.title")}
          message={tCommon("emptyState.message")}
        />
      )}
      <NpcPagination />
    </>
  );
}

const DesktopView = styled.div`
  @media (max-width: 768px) {
    display: none;
  }
`;

const MobileCardList = styled.div`
  display: none;

  @media (max-width: 768px) {
    display: flex;
    flex-direction: column;
    gap: 15px;
    padding: 0 2px;
    width: 100%;
  }
`;
