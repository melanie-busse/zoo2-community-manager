import { describe, test, expect, beforeEach } from "vitest";
import { useNpcStore } from "./useNpcStore";
import type { NpcItem } from "./useNpcStore";

const makeNpc = (id: number, localeName: string, optainedFrom: string): NpcItem => ({
  id,
  identifier: `npc_${id}`,
  optainedFrom,
  popularity: 10,
  localeName,
  texts: [],
});

const npcs: NpcItem[] = [
  makeNpc(1, "Zoe", "Event"),
  makeNpc(2, "Anna", "Shop"),
  makeNpc(3, "Max", "Akademie"),
];

const names = () => useNpcStore.getState().currentItems.map((n) => n.localeName);

describe("useNpcStore", () => {
  beforeEach(() => {
    useNpcStore.setState({
      allNpcs: [],
      currentItems: [],
      filteredCount: 0,
      currentPage: 1,
      itemsPerPage: 20,
      searchTerm: "",
      sortBy: "name",
      sortDirection: "asc",
    });
  });

  test("sortiert standardmäßig aufsteigend nach Name", () => {
    useNpcStore.getState().setInitialNpcs(npcs);
    expect(names()).toEqual(["Anna", "Max", "Zoe"]);
  });

  test("toggleSort auf name kehrt die Richtung um", () => {
    useNpcStore.getState().setInitialNpcs(npcs);
    useNpcStore.getState().toggleSort("name");
    expect(useNpcStore.getState().sortDirection).toBe("desc");
    expect(names()).toEqual(["Zoe", "Max", "Anna"]);
  });

  test("toggleSort auf optainedFrom sortiert aufsteigend nach Erhältlich durch", () => {
    useNpcStore.getState().setInitialNpcs(npcs);
    useNpcStore.getState().toggleSort("optainedFrom");
    const state = useNpcStore.getState();
    expect(state.sortBy).toBe("optainedFrom");
    expect(state.sortDirection).toBe("asc");
    expect(state.currentItems.map((n) => n.optainedFrom)).toEqual(["Akademie", "Event", "Shop"]);
  });

  test("Sortierung bleibt beim Suchen erhalten", () => {
    useNpcStore.getState().setInitialNpcs(npcs);
    useNpcStore.getState().toggleSort("name"); // desc
    useNpcStore.getState().setSearchTerm("a"); // Anna, Max
    expect(names()).toEqual(["Max", "Anna"]);
    expect(useNpcStore.getState().filteredCount).toBe(2);
  });

  test("nextPage liefert die sortierte zweite Seite", () => {
    const many = Array.from({ length: 25 }, (_, i) =>
      makeNpc(i + 1, `NPC ${String(i + 1).padStart(2, "0")}`, "Shop"),
    );
    useNpcStore.getState().setInitialNpcs(many);
    useNpcStore.getState().nextPage();
    expect(names()[0]).toBe("NPC 21");
    expect(useNpcStore.getState().currentItems).toHaveLength(5);
  });
});
