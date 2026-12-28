import { describe, test, expect, vi } from "vitest";

vi.mock("@/i18n/routing", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/service/frontend/Collection", () => ({
  createCollectionOnClient: vi.fn(),
  updateCollectionOnClient: vi.fn(),
}));

import { toRequirementInput, toRequirementRow } from "./CollectionForm";
import type { CollectionRequirementInput } from "@/types/collection";

const variantAnimalIds = new Map<string, number | undefined>([["12", 5]]);

const req = (overrides: Partial<CollectionRequirementInput>): CollectionRequirementInput => ({
  type: "ANIMAL",
  animalId: null,
  specialCoatId: null,
  decorationId: null,
  requiredLevel: null,
  sortOrder: 0,
  ...overrides,
});

describe("CollectionForm requirement mapping", () => {
  test.each([
    ["Tier", req({ type: "ANIMAL", animalId: 5, requiredLevel: 3 }), "ANIMAL", "5"],
    ["Farbvariante", req({ type: "ANIMAL", animalId: 5, specialCoatId: 12 }), "COAT", "12"],
    ["Statue", req({ type: "STATUE", animalId: 418 }), "STATUE", "418"],
    ["Dekoration", req({ type: "DECORATION", decorationId: 3 }), "DECORATION", "3"],
  ])("%s bleibt beim Laden und Speichern unverändert", (_label, input, kind, itemId) => {
    const row = toRequirementRow(input, 0);
    expect(row.kind).toBe(kind);
    expect(row.itemId).toBe(itemId);

    expect(toRequirementInput(row, 0, variantAnimalIds)).toEqual(input);
  });

  test("Farbvariante ohne Farbtext in der aktuellen Sprache behält ihr Tier", () => {
    const input = req({ type: "ANIMAL", animalId: 7, specialCoatId: 147 });
    // 147 fehlt in der Variantenliste
    expect(toRequirementInput(toRequirementRow(input, 0), 0, variantAnimalIds)).toEqual(input);
  });

  test("leere Auswahl wird als null gespeichert", () => {
    const row = { id: 1, kind: "STATUE" as const, itemId: "", requiredLevel: "" };
    expect(toRequirementInput(row, 2, variantAnimalIds)).toEqual(
      req({ type: "STATUE", sortOrder: 2 }),
    );
  });
});
