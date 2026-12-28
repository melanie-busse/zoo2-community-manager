import { describe, test, expect, beforeEach } from "vitest";
import { useDecorationStore } from "./useDecorationStore";
import type { BiomeDecorationItem } from "@/components/pages/zoo/decorations/BiomeDecorationOverviewContent";

const makeDeco = (
  id: number,
  name: string,
  biomeIdentifier: string,
  biomeName?: string,
): BiomeDecorationItem => ({
  id,
  identifier: `deco_${id}`,
  price: 100,
  pricetype: 1,
  popularity: 5,
  biome: {
    identifier: biomeIdentifier,
    biomestext: biomeName ? [{ biomeName }] : [],
  },
  texts: [{ name }],
});

const decorations: BiomeDecorationItem[] = [
  makeDeco(1, "Stein", "savanna", "Savanne"),
  makeDeco(2, "Baum", "arctic", "Arktis"),
  makeDeco(3, "Felsen", "jungle", "Dschungel"),
];

const names = () => useDecorationStore.getState().currentItems.map((d) => d.texts[0].name);

describe("useDecorationStore", () => {
  beforeEach(() => {
    useDecorationStore.setState({
      allDecorations: [],
      currentItems: [],
      filteredCount: 0,
      currentPage: 1,
      itemsPerPage: 20,
      searchTerm: "",
      selectedBiomeIdentifier: null,
      sortBy: "name",
      sortDirection: "asc",
    });
  });

  test("sortiert standardmäßig aufsteigend nach Name", () => {
    useDecorationStore.getState().setInitialDecorations(decorations);
    expect(names()).toEqual(["Baum", "Felsen", "Stein"]);
  });

  test("toggleSort auf name kehrt die Richtung um", () => {
    useDecorationStore.getState().setInitialDecorations(decorations);
    useDecorationStore.getState().toggleSort("name");
    expect(useDecorationStore.getState().sortDirection).toBe("desc");
    expect(names()).toEqual(["Stein", "Felsen", "Baum"]);
  });

  test("toggleSort auf biomeName sortiert nach übersetztem Biom-Namen", () => {
    useDecorationStore.getState().setInitialDecorations(decorations);
    useDecorationStore.getState().toggleSort("biomeName");
    const state = useDecorationStore.getState();
    expect(state.sortBy).toBe("biomeName");
    expect(state.sortDirection).toBe("asc");
    expect(state.currentItems.map((d) => d.biome.biomestext?.[0]?.biomeName)).toEqual([
      "Arktis",
      "Dschungel",
      "Savanne",
    ]);
  });

  test("fällt beim Biom-Namen auf den Identifier zurück, wenn kein Text vorhanden ist", () => {
    const withoutText = [makeDeco(1, "A", "zzz_biome"), makeDeco(2, "B", "aaa_biome")];
    useDecorationStore.getState().setInitialDecorations(withoutText);
    useDecorationStore.getState().toggleSort("biomeName");
    expect(names()).toEqual(["B", "A"]);
  });

  test("Sortierung bleibt beim Filtern nach Suchbegriff erhalten", () => {
    useDecorationStore.getState().setInitialDecorations(decorations);
    useDecorationStore.getState().toggleSort("name"); // desc
    useDecorationStore.getState().setSearchTerm("e"); // Stein, Felsen
    expect(names()).toEqual(["Stein", "Felsen"]);
    expect(useDecorationStore.getState().filteredCount).toBe(2);
  });

  test("filtert nach ausgewähltem Biom", () => {
    useDecorationStore.getState().setInitialDecorations(decorations);
    useDecorationStore.getState().setSelectedBiomeIdentifier("arctic");
    expect(names()).toEqual(["Baum"]);
  });
});
