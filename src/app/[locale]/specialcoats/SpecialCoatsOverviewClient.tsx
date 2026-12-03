"use client";

import React, { useEffect } from "react";
import { useSpecialCoatStore } from "@/store/useSpecialCoatStore";
import SpecialCoatsOverviewContent from "@/components/pages/specialCoats/SpecialCoatsOverview/SpecialCoatsOverviewContent";

interface SpecialCoatsOverviewClientProps {
  initialSpecialCoats: any[];
}

export default function SpecialCoatsOverviewClient({
  initialSpecialCoats,
}: SpecialCoatsOverviewClientProps) {
  const setInitialSpecialCoats = useSpecialCoatStore((state) => state.setInitialSpecialCoats);
  const clearInventoryFilters = useSpecialCoatStore((state) => state.clearInventoryFilters);

  useEffect(() => {
    if (initialSpecialCoats) {
      // The store is shared with the zoo inventory page. Its inventory-only filters
      // (region, owned count, level, glitter, status) would hide every coat here.
      clearInventoryFilters();
      setInitialSpecialCoats(initialSpecialCoats);
    }
  }, [initialSpecialCoats, setInitialSpecialCoats, clearInventoryFilters]);

  return <SpecialCoatsOverviewContent />;
}
