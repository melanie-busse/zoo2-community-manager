import { describe, test, expect, vi, beforeEach } from "vitest";
import {
  getPremiumVipAnimals,
  getAvailableYears,
  getAllNpcsForBonusForm,
  createEntry,
  updateEntry,
} from "./PremiumVipAnimalService";

vi.mock("@/lib/prisma", () => ({
  default: {
    premiumVipAnimalEntry: {
      findMany: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    npc: {
      findMany: vi.fn(),
    },
  },
}));

import prisma from "@/lib/prisma";

const mockFindMany = prisma.premiumVipAnimalEntry.findMany as ReturnType<typeof vi.fn>;
const mockCount = prisma.premiumVipAnimalEntry.count as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getPremiumVipAnimals", () => {
  test("returns paginated entries for PREMIUM type", async () => {
    mockFindMany.mockResolvedValue([
      { id: 1, type: "PREMIUM", startDate: null, endDate: null, animal: null, animalName: "Fossa", isNpc: false },
    ]);
    mockCount.mockResolvedValue(1);

    const result = await getPremiumVipAnimals("PREMIUM", { page: 1, pageSize: 25 });

    expect(result.entries).toHaveLength(1);
    expect(result.total).toBe(1);
    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { type: "PREMIUM" }, take: 25, skip: 0 })
    );
  });

  test("filters by identifier", async () => {
    mockFindMany.mockResolvedValue([]);
    mockCount.mockResolvedValue(0);

    await getPremiumVipAnimals("PREMIUM", { animalName: "Fox", page: 1, pageSize: 25 });

    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          identifier: { contains: "Fox" },
        }),
      })
    );
  });

  test("filters by year via startDate range", async () => {
    mockFindMany.mockResolvedValue([]);
    mockCount.mockResolvedValue(0);

    await getPremiumVipAnimals("VIP", { year: 2024, page: 1, pageSize: 25 });

    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          startDate: {
            gte: new Date(Date.UTC(2024, 0, 1)),
            lt: new Date(Date.UTC(2025, 0, 1)),
          },
        }),
      })
    );
  });

  test("calculates skip from page number", async () => {
    mockFindMany.mockResolvedValue([]);
    mockCount.mockResolvedValue(0);

    await getPremiumVipAnimals("PREMIUM", { page: 3, pageSize: 25 });

    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 50, take: 25 })
    );
  });

  test("omits animalName filter when not provided", async () => {
    mockFindMany.mockResolvedValue([]);
    mockCount.mockResolvedValue(0);

    await getPremiumVipAnimals("PREMIUM", { page: 1, pageSize: 25 });

    const callArg = mockFindMany.mock.calls[0][0];
    expect(callArg.where).not.toHaveProperty("animalName");
  });
});

describe("getAvailableYears", () => {
  test("returns distinct years descending for given type", async () => {
    mockFindMany.mockResolvedValue([
      { startDate: new Date("2026-03-01") },
      { startDate: new Date("2025-06-15") },
      { startDate: new Date("2024-11-20") },
    ]);

    const years = await getAvailableYears("PREMIUM");
    expect(years).toEqual([2026, 2025, 2024]);
  });
});

describe("special guest (NPC)", () => {
  const input = {
    type: "VIP" as const,
    identifier: "Derek",
    startDate: null,
    endDate: null,
    animalId: null,
    npcId: 33,
    isNpc: true,
  };

  test("getAllNpcsForBonusForm returns sorted NPCs with name and image", async () => {
    (prisma.npc.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([
      { id: 33, identifier: "derek", texts: [{ name: "Derek" }] },
      { id: 15, identifier: "mr_mayor", texts: [] },
      { id: 16, identifier: "zoo_cat_orange", texts: [{ name: "Bürokatze" }] },
    ]);

    const result = await getAllNpcsForBonusForm("de");

    expect(result).toEqual([
      { id: 16, name: "Bürokatze", identifier: "zoo_cat_orange", image: "/images/npc/zoo_cat_orange/image.png" },
      { id: 33, name: "Derek", identifier: "derek", image: "/images/npc/derek/image.png" },
      { id: 15, name: "mr_mayor", identifier: "mr_mayor", image: "/images/npc/mr_mayor/image.png" },
    ]);
  });

  test("createEntry stores npcId and isNpc", async () => {
    (prisma.premiumVipAnimalEntry.create as ReturnType<typeof vi.fn>).mockResolvedValue({ id: 1 });
    await createEntry(input);
    expect(prisma.premiumVipAnimalEntry.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ npcId: 33, isNpc: true, animalId: null }),
    });
  });

  test("updateEntry stores npcId and isNpc", async () => {
    (prisma.premiumVipAnimalEntry.update as ReturnType<typeof vi.fn>).mockResolvedValue({ id: 5 });
    await updateEntry(5, { ...input, npcId: null, isNpc: false, animalId: 7 });
    expect(prisma.premiumVipAnimalEntry.update).toHaveBeenCalledWith({
      where: { id: 5 },
      data: expect.objectContaining({ npcId: null, isNpc: false, animalId: 7 }),
    });
  });
});
