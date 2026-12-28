import { create } from "zustand";
import { SpecialCoat } from "@/types/specialCoat";
import { filterSpecialCoats, sortSpecialCoats, paginate } from "@/utils/SpecialCoatUtil";
import { confirmDeleteDialog, showErrorToast, showSuccessToast } from "@/utils/alerts";
import { toast } from "react-toastify";
import {
  createSpecialCoatOnClient,
  deleteSpecialCoatOnClient,
  updateSpecialCoatOnClient,
} from "@/service/frontend/SpecialCoat";

export type InventoryStatusFilter = "all" | "missing_partner" | "ready" | "not_owned";

interface SpecialCoatState {
  // 1. Listen-Zustände
  allSpecialCoats: SpecialCoat[];
  currentItems: SpecialCoat[];
  filteredCount: number;

  // 2. Bearbeitungs-Zustand
  editingSpecialCoat: SpecialCoat | null;
  saveSpecialCoat: (formData: any) => Promise<number | false | { error: string; message: string }>;

  // 3. Filter-Zustände
  searchTerm: string;
  selectedBiome: string | null;
  selectedShelterLevel: number | null;
  inventoryStatus: InventoryStatusFilter;
  contestOnly: boolean;
  filterRegionId: number | null;
  filterOwnedCount: number | null;
  filterLevel10: boolean;
  filterLevel20: boolean;
  filterGlitter: boolean;
  sortBy: string;
  sortDirection: "asc" | "desc";
  currentPage: number;
  itemsPerPage: number;
  selectedSpecialCoat: SpecialCoat | null;

  // 4. Aktionen für die Übersicht & Filter
  setInitialSpecialCoats: (coats: SpecialCoat[]) => void;
  setSelectedSpecialCoat: (coat: SpecialCoat | null) => void;
  toggleSort: (key: string) => void;
  nextPage: () => void;
  prevPage: () => void;
  setPage: (page: number) => void;

  // 5. Filter-Setter
  setSearchTerm: (term: string) => void;
  setSelectedBiome: (biome: string | null) => void;
  setSelectedShelterLevel: (level: number | null) => void;
  setInventoryStatusFilter: (status: InventoryStatusFilter) => void;
  setContestOnly: (value: boolean) => void;
  setFilterRegionId: (id: number | null) => void;
  setFilterOwnedCount: (count: number | null) => void;
  setFilterLevel10: (value: boolean) => void;
  setFilterLevel20: (value: boolean) => void;
  setFilterGlitter: (value: boolean) => void;
  resetFilters: () => void;
  /** Clears filters that only exist on the zoo inventory page (the overview has no controls for them). */
  clearInventoryFilters: () => void;

  // 6. Aktionen für Edit & Delete
  setEditingSpecialCoat: (coat: SpecialCoat | null) => void;
  clearEditingSpecialCoat: () => void;
  deleteSpecialCoat: (id: number, t: any, tCommon: any) => Promise<boolean>;
}

export const useSpecialCoatStore = create<SpecialCoatState>((set, get) => {
  const runPipeline = (all: SpecialCoat[], state: any) => {
    const filtered = filterSpecialCoats(all, {
      searchTerm: state.searchTerm,
      selectedBiome: state.selectedBiome,
      selectedShelterLevel: state.selectedShelterLevel,
      inventoryStatus: state.inventoryStatus,
      contestOnly: state.contestOnly,
      filterRegionId: state.filterRegionId,
      filterOwnedCount: state.filterOwnedCount,
      filterLevel10: state.filterLevel10,
      filterLevel20: state.filterLevel20,
      filterGlitter: state.filterGlitter,
    });

    const sorted = sortSpecialCoats(filtered, {
      sortBy: state.sortBy,
      sortDirection: state.sortDirection,
    });

    const paginated = paginate(sorted, state.currentPage, state.itemsPerPage);

    return {
      currentItems: paginated,
      filteredCount: filtered.length,
    };
  };

  return {
    allSpecialCoats: [],
    currentItems: [],
    filteredCount: 0,

    editingSpecialCoat: null,

    searchTerm: "",
    selectedBiome: null,
    selectedShelterLevel: null,
    inventoryStatus: "all",
    contestOnly: false,
    filterRegionId: null,
    filterOwnedCount: null,
    filterLevel10: false,
    filterLevel20: false,
    filterGlitter: false,
    sortBy: "coatName",
    sortDirection: "asc",
    currentPage: 1,
    itemsPerPage: 12,
    selectedSpecialCoat: null,

    setInitialSpecialCoats: (coats) =>
      set((state) => {
        return {
          allSpecialCoats: coats,
          currentPage: 1,
          ...runPipeline(coats, { ...state, currentPage: 1 }),
        };
      }),

    setSelectedSpecialCoat: (coat) => set({ selectedSpecialCoat: coat }),

    saveSpecialCoat: async (formData) => {
      const isEdit = !!formData.id;
      let result: any;

      const payload = {
        ...formData,
        originIds: (formData.origins ?? []).map((o: { id: number }) => o.id),
      };

      try {
        if (isEdit) {
          result = await updateSpecialCoatOnClient(formData.id, payload);
        } else {
          result = await createSpecialCoatOnClient(payload);
        }

        set((state) => {
          let updatedAll = [...state.allSpecialCoats];
          if (isEdit) {
            updatedAll = updatedAll.map((c) => (c.id === result.id ? result : c));
          } else {
            updatedAll.push(result);
          }
          return {
            allSpecialCoats: updatedAll,
            editingSpecialCoat: null,
            ...runPipeline(updatedAll, state),
          };
        });

        return result.id as number;
      } catch (error: any) {
        console.error("Fetch Error:", error);

        // Mayor-Schutz beim Speichern abfangen
        const responseData = error?.response?.data || error?.data;
        if (error?.status === 403 || responseData?.error === "MayorReadonly") {
          return {
            error: "MayorReadonly",
            message: responseData?.message || "Read-only mode for Mayor.",
          };
        }

        showErrorToast(error.message || "Fehler beim Speichern");
        return false;
      }
    },

    setSearchTerm: (term) =>
      set((state) => {
        const nextState = { ...state, searchTerm: term, currentPage: 1 };
        return {
          searchTerm: term,
          currentPage: 1,
          ...runPipeline(state.allSpecialCoats, nextState),
        };
      }),

    setSelectedBiome: (biome) =>
      set((state) => {
        const nextState = { ...state, selectedBiome: biome, currentPage: 1 };
        return {
          selectedBiome: biome,
          currentPage: 1,
          ...runPipeline(state.allSpecialCoats, nextState),
        };
      }),

    setSelectedShelterLevel: (level) =>
      set((state) => {
        const nextState = { ...state, selectedShelterLevel: level, currentPage: 1 };
        return {
          selectedShelterLevel: level,
          currentPage: 1,
          ...runPipeline(state.allSpecialCoats, nextState),
        };
      }),

    setInventoryStatusFilter: (status) =>
      set((state) => {
        const nextState = { ...state, inventoryStatus: status, currentPage: 1 };
        return {
          inventoryStatus: status,
          currentPage: 1,
          ...runPipeline(state.allSpecialCoats, nextState),
        };
      }),

    toggleSort: (key) =>
      set((state) => {
        const isSameKey = state.sortBy === key;
        const nextDirection = isSameKey && state.sortDirection === "asc" ? "desc" : "asc";
        const nextState = { ...state, sortBy: key, sortDirection: nextDirection };
        return {
          sortBy: key,
          sortDirection: nextDirection,
          ...runPipeline(state.allSpecialCoats, nextState),
        };
      }),

    setPage: (page) =>
      set((state) => {
        const nextState = { ...state, currentPage: page };
        return { currentPage: page, ...runPipeline(state.allSpecialCoats, nextState) };
      }),

    nextPage: () =>
      set((state) => {
        const totalPages = Math.ceil(state.filteredCount / state.itemsPerPage);
        if (state.currentPage >= totalPages) return {};
        const nextPage = state.currentPage + 1;
        return {
          currentPage: nextPage,
          ...runPipeline(state.allSpecialCoats, { ...state, currentPage: nextPage }),
        };
      }),

    prevPage: () =>
      set((state) => {
        if (state.currentPage <= 1) return {};
        const prevPage = state.currentPage - 1;
        return {
          currentPage: prevPage,
          ...runPipeline(state.allSpecialCoats, { ...state, currentPage: prevPage }),
        };
      }),

    setContestOnly: (value) =>
      set((state) => {
        const nextState = { ...state, contestOnly: value, currentPage: 1 };
        return { contestOnly: value, currentPage: 1, ...runPipeline(state.allSpecialCoats, nextState) };
      }),

    setFilterRegionId: (id) =>
      set((state) => {
        const nextState = { ...state, filterRegionId: id, currentPage: 1 };
        return { filterRegionId: id, currentPage: 1, ...runPipeline(state.allSpecialCoats, nextState) };
      }),

    setFilterOwnedCount: (count) =>
      set((state) => {
        const nextState = { ...state, filterOwnedCount: count, currentPage: 1 };
        return { filterOwnedCount: count, currentPage: 1, ...runPipeline(state.allSpecialCoats, nextState) };
      }),

    setFilterLevel10: (value) =>
      set((state) => {
        const nextState = { ...state, filterLevel10: value, currentPage: 1 };
        return { filterLevel10: value, currentPage: 1, ...runPipeline(state.allSpecialCoats, nextState) };
      }),

    setFilterLevel20: (value) =>
      set((state) => {
        const nextState = { ...state, filterLevel20: value, currentPage: 1 };
        return { filterLevel20: value, currentPage: 1, ...runPipeline(state.allSpecialCoats, nextState) };
      }),

    setFilterGlitter: (value) =>
      set((state) => {
        const nextState = { ...state, filterGlitter: value, currentPage: 1 };
        return { filterGlitter: value, currentPage: 1, ...runPipeline(state.allSpecialCoats, nextState) };
      }),

    resetFilters: () =>
      set((state) => {
        const clearedState = {
          ...state,
          searchTerm: "",
          selectedBiome: null,
          selectedShelterLevel: null,
          inventoryStatus: "all" as const,
          contestOnly: false,
          filterRegionId: null,
          filterOwnedCount: null,
          filterLevel10: false,
          filterLevel20: false,
          filterGlitter: false,
          sortBy: "coatName",
          sortDirection: "asc" as const,
          currentPage: 1,
          selectedSpecialCoat: null,
        };
        return { ...clearedState, ...runPipeline(state.allSpecialCoats, clearedState) };
      }),

    clearInventoryFilters: () =>
      set((state) => {
        const clearedState = {
          ...state,
          inventoryStatus: "all" as const,
          filterRegionId: null,
          filterOwnedCount: null,
          filterLevel10: false,
          filterLevel20: false,
          filterGlitter: false,
          currentPage: 1,
        };
        return { ...clearedState, ...runPipeline(state.allSpecialCoats, clearedState) };
      }),

    setEditingSpecialCoat: (coat) => set({ editingSpecialCoat: coat }),
    clearEditingSpecialCoat: () => set({ editingSpecialCoat: null }),

    deleteSpecialCoat: async (id: number, t: any, tCommon: any) => {
      const confirmed = await confirmDeleteDialog({
        title: t("messages.deleteErrorTitle"),
        text: t("messages.confirmDelete"),
        confirmButtonText: tCommon("messages.yes_delete"),
        cancelButtonText: tCommon("messages.cancel"),
      });

      if (!confirmed) return false;

      try {
        await deleteSpecialCoatOnClient(id);

        set((state) => {
          const updated = state.allSpecialCoats.filter((c) => c.id !== id);
          const nextSelected =
            state.selectedSpecialCoat?.id === id ? null : state.selectedSpecialCoat;

          const filtered = filterSpecialCoats(updated, {
            searchTerm: state.searchTerm,
            selectedBiome: state.selectedBiome,
            selectedShelterLevel: state.selectedShelterLevel,
            inventoryStatus: state.inventoryStatus,
            contestOnly: state.contestOnly,
            filterRegionId: state.filterRegionId,
            filterLevel10: state.filterLevel10,
            filterLevel20: state.filterLevel20,
            filterGlitter: state.filterGlitter,
          });

          const totalPages = Math.ceil(filtered.length / state.itemsPerPage);
          const nextPage =
            state.currentPage > totalPages ? Math.max(1, totalPages) : state.currentPage;

          const nextState = { ...state, currentPage: nextPage };

          return {
            allSpecialCoats: updated,
            selectedSpecialCoat: nextSelected,
            currentPage: nextPage,
            ...runPipeline(updated, nextState),
          };
        });

        showSuccessToast(t("messages.deleteSuccess"));
        return true;
      } catch (error: any) {
        console.error("Delete Error:", error);

        // Mayor-Schutz beim Löschen abfangen
        const responseData = error?.response?.data || error?.data;
        if (error?.status === 403 || responseData?.error === "MayorReadonly") {
          toast.info(responseData?.message || t("messages.mayorReadonlyNotice"));
          return false;
        }

        showErrorToast(error.message);
        return false;
      }
    },
  };
});
