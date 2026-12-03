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

const sortValueGetters: Record<string, (npc: NpcItem) => string> = {
  name: (npc) => npc.localeName ?? "",
  optainedFrom: (npc) => npc.optainedFrom ?? "",
};

function sortNpcs(npcs: NpcItem[], sortBy: string, sortDirection: "asc" | "desc"): NpcItem[] {
  const getValue = sortValueGetters[sortBy];
  if (!getValue) return npcs;
  const sorted = [...npcs].sort((a, b) => getValue(a).localeCompare(getValue(b)));
  return sortDirection === "asc" ? sorted : sorted.reverse();
}

interface NpcState {
  allNpcs: NpcItem[];
  currentItems: NpcItem[];
  filteredCount: number;
  currentPage: number;
  itemsPerPage: number;
  searchTerm: string;
  sortBy: string;
  sortDirection: "asc" | "desc";

  setInitialNpcs: (npcs: NpcItem[]) => void;
  setSearchTerm: (term: string) => void;
  toggleSort: (key: string) => void;
  nextPage: () => void;
  prevPage: () => void;
}

type PipelineState = Pick<
  NpcState,
  "searchTerm" | "sortBy" | "sortDirection" | "currentPage" | "itemsPerPage"
>;

function runPipeline(allNpcs: NpcItem[], state: PipelineState) {
  const filtered = filterNpcs(allNpcs, state.searchTerm);
  const sorted = sortNpcs(filtered, state.sortBy, state.sortDirection);
  return {
    filteredCount: filtered.length,
    currentItems: paginate(sorted, state.currentPage, state.itemsPerPage),
  };
}

export const useNpcStore = create<NpcState>((set) => ({
  allNpcs: [],
  currentItems: [],
  filteredCount: 0,
  currentPage: 1,
  itemsPerPage: 20,
  searchTerm: "",
  sortBy: "name",
  sortDirection: "asc",

  setInitialNpcs: (npcs) =>
    set((state) => ({
      allNpcs: npcs,
      currentPage: 1,
      ...runPipeline(npcs, { ...state, currentPage: 1 }),
    })),

  setSearchTerm: (term) =>
    set((state) => ({
      searchTerm: term,
      currentPage: 1,
      ...runPipeline(state.allNpcs, { ...state, searchTerm: term, currentPage: 1 }),
    })),

  toggleSort: (key) =>
    set((state) => {
      const nextDirection: "asc" | "desc" =
        state.sortBy === key && state.sortDirection === "asc" ? "desc" : "asc";
      return {
        sortBy: key,
        sortDirection: nextDirection,
        ...runPipeline(state.allNpcs, { ...state, sortBy: key, sortDirection: nextDirection }),
      };
    }),

  nextPage: () =>
    set((state) => {
      const totalPages = Math.ceil(state.filteredCount / state.itemsPerPage);
      if (state.currentPage >= totalPages) return {};
      const next = state.currentPage + 1;
      return {
        currentPage: next,
        currentItems: runPipeline(state.allNpcs, { ...state, currentPage: next }).currentItems,
      };
    }),

  prevPage: () =>
    set((state) => {
      if (state.currentPage <= 1) return {};
      const prev = state.currentPage - 1;
      return {
        currentPage: prev,
        currentItems: runPipeline(state.allNpcs, { ...state, currentPage: prev }).currentItems,
      };
    }),
}));
