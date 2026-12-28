import { create } from "zustand";
import { paginate } from "@/utils/AnimalUtil";

export interface BiomeItem {
  id: number;
  identifier: string;
  price: number | null;
  expansionsCost: number | null;
  biomestext: { biomeName: string }[];
  priceType: { name: string } | null;
}

function getBiomeName(biome: BiomeItem): string {
  return biome.biomestext[0]?.biomeName ?? biome.identifier;
}

function filterBiomes(biomes: BiomeItem[], searchTerm: string): BiomeItem[] {
  if (!searchTerm) return biomes;
  const lower = searchTerm.toLowerCase();
  return biomes.filter((biome) => getBiomeName(biome).toLowerCase().includes(lower));
}

function sortBiomes(
  biomes: BiomeItem[],
  sortBy: string,
  sortDirection: "asc" | "desc",
): BiomeItem[] {
  if (sortBy !== "name") return biomes;
  const sorted = [...biomes].sort((a, b) => getBiomeName(a).localeCompare(getBiomeName(b)));
  return sortDirection === "asc" ? sorted : sorted.reverse();
}

interface BiomeState {
  allBiomes: BiomeItem[];
  currentItems: BiomeItem[];
  filteredCount: number;
  currentPage: number;
  itemsPerPage: number;
  searchTerm: string;
  sortBy: string;
  sortDirection: "asc" | "desc";

  setInitialBiomes: (biomes: BiomeItem[]) => void;
  setSearchTerm: (term: string) => void;
  toggleSort: (key: string) => void;
  nextPage: () => void;
  prevPage: () => void;
}

type PipelineState = Pick<
  BiomeState,
  "searchTerm" | "sortBy" | "sortDirection" | "currentPage" | "itemsPerPage"
>;

function runPipeline(allBiomes: BiomeItem[], state: PipelineState) {
  const filtered = filterBiomes(allBiomes, state.searchTerm);
  const sorted = sortBiomes(filtered, state.sortBy, state.sortDirection);
  return {
    filteredCount: filtered.length,
    currentItems: paginate(sorted, state.currentPage, state.itemsPerPage),
  };
}

export const useBiomeStore = create<BiomeState>((set) => ({
  allBiomes: [],
  currentItems: [],
  filteredCount: 0,
  currentPage: 1,
  itemsPerPage: 20,
  searchTerm: "",
  sortBy: "name",
  sortDirection: "asc",

  setInitialBiomes: (biomes) =>
    set((state) => ({
      allBiomes: biomes,
      currentPage: 1,
      ...runPipeline(biomes, { ...state, currentPage: 1 }),
    })),

  setSearchTerm: (term) =>
    set((state) => ({
      searchTerm: term,
      currentPage: 1,
      ...runPipeline(state.allBiomes, { ...state, searchTerm: term, currentPage: 1 }),
    })),

  toggleSort: (key) =>
    set((state) => {
      const nextDirection: "asc" | "desc" =
        state.sortBy === key && state.sortDirection === "asc" ? "desc" : "asc";
      return {
        sortBy: key,
        sortDirection: nextDirection,
        ...runPipeline(state.allBiomes, { ...state, sortBy: key, sortDirection: nextDirection }),
      };
    }),

  nextPage: () =>
    set((state) => {
      const totalPages = Math.ceil(state.filteredCount / state.itemsPerPage);
      if (state.currentPage >= totalPages) return {};
      const next = state.currentPage + 1;
      return {
        currentPage: next,
        currentItems: runPipeline(state.allBiomes, { ...state, currentPage: next }).currentItems,
      };
    }),

  prevPage: () =>
    set((state) => {
      if (state.currentPage <= 1) return {};
      const prev = state.currentPage - 1;
      return {
        currentPage: prev,
        currentItems: runPipeline(state.allBiomes, { ...state, currentPage: prev }).currentItems,
      };
    }),
}));
