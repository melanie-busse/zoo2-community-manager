"use client";

import React from "react";
import { useTranslations } from "next-intl";
import FilterCard from "@/components/elements/Filter/FilterCard";
import { SearchInputField } from "@/components/elements/Filter/SearchInputField";
import { useNpcStore } from "@/store/useNpcStore";

export default function NpcFilter() {
  const t = useTranslations("npc");
  const searchTerm = useNpcStore((state) => state.searchTerm);
  const setSearchTerm = useNpcStore((state) => state.setSearchTerm);

  return (
    <FilterCard>
      <SearchInputField
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder={t("search_placeholder")}
      />
    </FilterCard>
  );
}
