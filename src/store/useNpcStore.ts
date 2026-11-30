import { create } from "zustand";
import { paginate } from "@/utils/AnimalUtil";

export interface NpcItem {
  id: number;
  identifier: string;
  optainedFrom: string;
  popularity: number;
  localeName: string;
  texts: { languageCode: string; name: string; description: string }[];
}

function filterNpcs(npcs: NpcItem[], searchTerm: string): NpcItem[] {
  if (!searchTerm) return npcs;
  const lower = searchTerm.toLowerCase();
  return npcs.filter((n) => n.localeName.toLowerCase().includes(lower));
}

interface NpcState {
  allNpcs: NpcItem[];
  currentItems: NpcItem[];
  filteredCount: number;
  currentPage: number;
  itemsPerPage: number;
  searchTerm: string;

  setInitialNpcs: (npcs: NpcItem[]) => void;
  setSearchTerm: (term: string) => void;
  nextPage: () => void;
  prevPage: () => void;
}

function runPipeline(
  allNpcs: NpcItem[],
  searchTerm: string,
  currentPage: number,
  itemsPerPage: number,
) {
  const filtered = filterNpcs(allNpcs, searchTerm);
  return {
    filteredCount: filtered.length,
    currentItems: paginate(filtered, currentPage, itemsPerPage),
  };
}

export const useNpcStore = create<NpcState>((set) => ({
  allNpcs: [],
  currentItems: [],
  filteredCount: 0,
  currentPage: 1,
  itemsPerPage: 20,
  searchTerm: "",

  setInitialNpcs: (npcs) =>
    set((state) => ({
      allNpcs: npcs,
      currentPage: 1,
      ...runPipeline(npcs, state.searchTerm, 1, state.itemsPerPage),
    })),

  setSearchTerm: (term) =>
    set((state) => ({
      searchTerm: term,
      currentPage: 1,
      ...runPipeline(state.allNpcs, term, 1, state.itemsPerPage),
    })),

  nextPage: () =>
    set((state) => {
      const totalPages = Math.ceil(state.filteredCount / state.itemsPerPage);
      if (state.currentPage >= totalPages) return {};
      const next = state.currentPage + 1;
      const filtered = filterNpcs(state.allNpcs, state.searchTerm);
      return { currentPage: next, currentItems: paginate(filtered, next, state.itemsPerPage) };
    }),

  prevPage: () =>
    set((state) => {
      if (state.currentPage <= 1) return {};
      const prev = state.currentPage - 1;
      const filtered = filterNpcs(state.allNpcs, state.searchTerm);
      return { currentPage: prev, currentItems: paginate(filtered, prev, state.itemsPerPage) };
    }),
}));
