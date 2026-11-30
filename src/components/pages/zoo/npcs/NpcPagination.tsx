"use client";

import Pagination from "@/components/elements/Pagination/Pagination";
import { useNpcStore } from "@/store/useNpcStore";

export default function NpcPagination() {
  const currentPage = useNpcStore((state) => state.currentPage);
  const filteredCount = useNpcStore((state) => state.filteredCount);
  const itemsPerPage = useNpcStore((state) => state.itemsPerPage);
  const nextPage = useNpcStore((state) => state.nextPage);
  const prevPage = useNpcStore((state) => state.prevPage);

  return (
    <Pagination
      currentPage={currentPage}
      filteredCount={filteredCount}
      itemsPerPage={itemsPerPage}
      onNext={() => nextPage()}
      onPrev={() => prevPage()}
    />
  );
}
