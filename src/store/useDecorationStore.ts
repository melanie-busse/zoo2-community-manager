import { create } from "zustand";
import { paginate } from "@/utils/AnimalUtil";
import type { BiomeDecorationItem } from "@/components/pages/zoo/decorations/BiomeDecorationOverviewContent";

export function getDecorationName(deco: BiomeDecorationItem): string {
  return deco.texts[0]?.name ?? deco.identifier;
}

export function getDecorationBiomeName(deco: BiomeDecorationItem): string {
  return deco.biome.biomestext?.[0]?.biomeName ?? deco.biome.identifier;
}

function filterDecorations(
  decorations: BiomeDecorationItem[],
  searchTerm: string,
  selectedBiomeIdentifier: string | null,
): BiomeDecorationItem[] {
  return decorations.filter((deco) => {
    const matchesSearch =
      !searchTerm || getDecorationName(deco).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBiome =
      !selectedBiomeIdentifier || deco.biome.identifier === selectedBiomeIdentifier;
    return matchesSearch && matchesBiome;
  });
}

const sortValueGetters: Record<string, (deco: BiomeDecorationItem) => string> = {
  name: getDecorationName,
  biomeName: getDecorationBiomeName,
};

function sortDecorations(
  decorations: BiomeDecorationItem[],
  sortBy: string,
  sortDirection: "asc" | "desc",
): BiomeDecorationItem[] {
  const getValue = sortValueGetters[sortBy];
  if (!getValue) return decorations;
  const sorted = [...decorations].sort((a, b) => getValue(a).localeCompare(getValue(b)));
  return sortDirection === "asc" ? sorted : sorted.reverse();
}

interface DecorationState {
  allDecorations: BiomeDecorationItem[];
  currentItems: BiomeDecorationItem[];
  filteredCount: number;
  currentPage: number;
  itemsPerPage: number;
  searchTerm: string;
  selectedBiomeIdentifier: string | null;
  sortBy: string;
  sortDirection: "asc" | "desc";

  setInitialDecorations: (decorations: BiomeDecorationItem[]) => void;
  setSearchTerm: (term: string) => void;
  setSelectedBiomeIdentifier: (id: string | null) => void;
  toggleSort: (key: string) => void;
  nextPage: () => void;
  prevPage: () => void;
}

type PipelineState = Pick<
  DecorationState,
  | "searchTerm"
  | "selectedBiomeIdentifier"
  | "sortBy"
  | "sortDirection"
  | "currentPage"
  | "itemsPerPage"
>;

function runPipeline(allDecorations: BiomeDecorationItem[], state: PipelineState) {
  const filtered = filterDecorations(allDecorations, state.searchTerm, state.selectedBiomeIdentifier);
  const sorted = sortDecorations(filtered, state.sortBy, state.sortDirection);
  return {
    filteredCount: filtered.length,
    currentItems: paginate(sorted, state.currentPage, state.itemsPerPage),
  };
}

export const useDecorationStore = create<DecorationState>((set) => ({
  allDecorations: [],
  currentItems: [],
  filteredCount: 0,
  currentPage: 1,
  itemsPerPage: 20,
  searchTerm: "",
  selectedBiomeIdentifier: null,
  sortBy: "name",
  sortDirection: "asc",

  setInitialDecorations: (decorations) =>
    set((state) => ({
      allDecorations: decorations,
      currentPage: 1,
      ...runPipeline(decorations, { ...state, currentPage: 1 }),
    })),

  setSearchTerm: (term) =>
    set((state) => ({
      searchTerm: term,
      currentPage: 1,
      ...runPipeline(state.allDecorations, { ...state, searchTerm: term, currentPage: 1 }),
    })),

  setSelectedBiomeIdentifier: (id) =>
    set((state) => ({
      selectedBiomeIdentifier: id,
      currentPage: 1,
      ...runPipeline(state.allDecorations, { ...state, selectedBiomeIdentifier: id, currentPage: 1 }),
    })),

  toggleSort: (key) =>
    set((state) => {
      const nextDirection: "asc" | "desc" =
        state.sortBy === key && state.sortDirection === "asc" ? "desc" : "asc";
      return {
        sortBy: key,
        sortDirection: nextDirection,
        ...runPipeline(state.allDecorations, { ...state, sortBy: key, sortDirection: nextDirection }),
      };
    }),

  nextPage: () =>
    set((state) => {
      const totalPages = Math.ceil(state.filteredCount / state.itemsPerPage);
      if (state.currentPage >= totalPages) return {};
      const next = state.currentPage + 1;
      return {
        currentPage: next,
        currentItems: runPipeline(state.allDecorations, { ...state, currentPage: next }).currentItems,
      };
    }),

  prevPage: () =>
    set((state) => {
      if (state.currentPage <= 1) return {};
      const prev = state.currentPage - 1;
      return {
        currentPage: prev,
        currentItems: runPipeline(state.allDecorations, { ...state, currentPage: prev }).currentItems,
      };
    }),
}));
