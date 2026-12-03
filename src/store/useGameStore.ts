import { create } from "zustand";
import { paginate } from "@/utils/AnimalUtil";
import type { BiomeGame } from "@/components/pages/zoo/games/BiomeGameOverviewContent";

function getGameName(game: BiomeGame): string {
  return game.texts[0]?.name ?? game.identifier;
}

function getGameBiomeName(game: BiomeGame): string {
  return game.biomeName ?? game.biomeIdentifier;
}

function filterGames(
  games: BiomeGame[],
  searchTerm: string,
  selectedBiomeIdentifier: string | null,
): BiomeGame[] {
  return games.filter((game) => {
    const matchesSearch =
      !searchTerm || getGameName(game).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBiome =
      !selectedBiomeIdentifier || game.biomeIdentifier === selectedBiomeIdentifier;
    return matchesSearch && matchesBiome;
  });
}

const sortValueGetters: Record<string, (game: BiomeGame) => string> = {
  name: getGameName,
  biomeName: getGameBiomeName,
};

function sortGames(
  games: BiomeGame[],
  sortBy: string,
  sortDirection: "asc" | "desc",
): BiomeGame[] {
  const getValue = sortValueGetters[sortBy];
  if (!getValue) return games;
  const sorted = [...games].sort((a, b) => getValue(a).localeCompare(getValue(b)));
  return sortDirection === "asc" ? sorted : sorted.reverse();
}

interface GameState {
  allGames: BiomeGame[];
  currentItems: BiomeGame[];
  filteredCount: number;
  currentPage: number;
  itemsPerPage: number;
  searchTerm: string;
  selectedBiomeIdentifier: string | null;
  sortBy: string;
  sortDirection: "asc" | "desc";

  setInitialGames: (games: BiomeGame[]) => void;
  setSearchTerm: (term: string) => void;
  setSelectedBiomeIdentifier: (id: string | null) => void;
  toggleSort: (key: string) => void;
  nextPage: () => void;
  prevPage: () => void;
}

type PipelineState = Pick<
  GameState,
  | "searchTerm"
  | "selectedBiomeIdentifier"
  | "sortBy"
  | "sortDirection"
  | "currentPage"
  | "itemsPerPage"
>;

function runPipeline(allGames: BiomeGame[], state: PipelineState) {
  const filtered = filterGames(allGames, state.searchTerm, state.selectedBiomeIdentifier);
  const sorted = sortGames(filtered, state.sortBy, state.sortDirection);
  return {
    filteredCount: filtered.length,
    currentItems: paginate(sorted, state.currentPage, state.itemsPerPage),
  };
}

export const useGameStore = create<GameState>((set) => ({
  allGames: [],
  currentItems: [],
  filteredCount: 0,
  currentPage: 1,
  itemsPerPage: 20,
  searchTerm: "",
  selectedBiomeIdentifier: null,
  sortBy: "name",
  sortDirection: "asc",

  setInitialGames: (games) =>
    set((state) => ({
      allGames: games,
      currentPage: 1,
      ...runPipeline(games, { ...state, currentPage: 1 }),
    })),

  setSearchTerm: (term) =>
    set((state) => ({
      searchTerm: term,
      currentPage: 1,
      ...runPipeline(state.allGames, { ...state, searchTerm: term, currentPage: 1 }),
    })),

  setSelectedBiomeIdentifier: (id) =>
    set((state) => ({
      selectedBiomeIdentifier: id,
      currentPage: 1,
      ...runPipeline(state.allGames, { ...state, selectedBiomeIdentifier: id, currentPage: 1 }),
    })),

  toggleSort: (key) =>
    set((state) => {
      const nextDirection: "asc" | "desc" =
        state.sortBy === key && state.sortDirection === "asc" ? "desc" : "asc";
      return {
        sortBy: key,
        sortDirection: nextDirection,
        ...runPipeline(state.allGames, { ...state, sortBy: key, sortDirection: nextDirection }),
      };
    }),

  nextPage: () =>
    set((state) => {
      const totalPages = Math.ceil(state.filteredCount / state.itemsPerPage);
      if (state.currentPage >= totalPages) return {};
      const next = state.currentPage + 1;
      return {
        currentPage: next,
        currentItems: runPipeline(state.allGames, { ...state, currentPage: next }).currentItems,
      };
    }),

  prevPage: () =>
    set((state) => {
      if (state.currentPage <= 1) return {};
      const prev = state.currentPage - 1;
      return {
        currentPage: prev,
        currentItems: runPipeline(state.allGames, { ...state, currentPage: prev }).currentItems,
      };
    }),
}));
