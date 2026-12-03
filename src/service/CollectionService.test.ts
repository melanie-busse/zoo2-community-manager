import { describe, test, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const txMock = {
  collection: { create: vi.fn(), update: vi.fn() },
  collectionText: { deleteMany: vi.fn(), createMany: vi.fn() },
  collectionRequirement: { deleteMany: vi.fn(), createMany: vi.fn() },
};

vi.mock("@/lib/prisma", () => ({
  prisma: {
    $transaction: vi.fn((cb: any) => cb(txMock)),
    collection: { findMany: vi.fn(), delete: vi.fn() },
    collectionText: { deleteMany: vi.fn(), createMany: vi.fn() },
    collectionRequirement: { deleteMany: vi.fn(), createMany: vi.fn() },
    decoration: { findMany: vi.fn() },
  },
}));

import { prisma } from "@/lib/prisma";
import {
  createCollection,
  updateCollection,
  deleteCollection,
  getAllDecorationOptions,
} from "@/service/CollectionService";

const prismaMock = prisma as any;

const baseInput = {
  regionId: 1,
  rewardAnimalId: null,
  rewardSpecialCoatId: null,
  stars: 2,
  texts: [{ languageCode: "de", name: "Mein Album" }],
  requirements: [
    { type: "ANIMAL" as const, animalId: 5, specialCoatId: null, decorationId: null, requiredLevel: 3, sortOrder: 0 },
  ],
};

describe("CollectionService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    txMock.collection.create.mockResolvedValue({ id: 42 });
    txMock.collectionText.deleteMany.mockResolvedValue({});
    txMock.collectionRequirement.deleteMany.mockResolvedValue({});
    txMock.collectionText.createMany.mockResolvedValue({});
    txMock.collectionRequirement.createMany.mockResolvedValue({});
    txMock.collection.update.mockResolvedValue({});
    prismaMock.collection.delete.mockResolvedValue({});
  });

  test("createCollection slugifies first text name as identifier", async () => {
    await createCollection(baseInput);
    expect(txMock.collection.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ identifier: "mein_album" }),
      }),
    );
  });

  test("createCollection runs inside a transaction", async () => {
    await createCollection(baseInput);
    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
  });

  test("createCollection returns the new collection id", async () => {
    const result = await createCollection(baseInput);
    expect(result).toEqual({ id: 42 });
  });

  test("updateCollection deletes texts and requirements before recreating", async () => {
    await updateCollection(7, baseInput);
    expect(txMock.collectionText.deleteMany).toHaveBeenCalledWith({ where: { collectionId: 7 } });
    expect(txMock.collectionRequirement.deleteMany).toHaveBeenCalledWith({ where: { collectionId: 7 } });
    expect(txMock.collectionText.createMany).toHaveBeenCalled();
    expect(txMock.collectionRequirement.createMany).toHaveBeenCalled();
  });

  test("deleteCollection calls prisma.collection.delete with id", async () => {
    await deleteCollection(9);
    expect(prismaMock.collection.delete).toHaveBeenCalledWith({ where: { id: 9 } });
  });

  test("updateCollection keeps color variant, statue and decoration references", async () => {
    await updateCollection(7, {
      ...baseInput,
      requirements: [
        { type: "ANIMAL", animalId: 5, specialCoatId: 12, decorationId: null, requiredLevel: null, sortOrder: 0 },
        { type: "STATUE", animalId: 418, specialCoatId: null, decorationId: null, requiredLevel: null, sortOrder: 1 },
        { type: "DECORATION", animalId: null, specialCoatId: null, decorationId: 3, requiredLevel: null, sortOrder: 2 },
      ],
    });
    const rows = txMock.collectionRequirement.createMany.mock.calls[0][0].data;
    expect(rows).toEqual([
      expect.objectContaining({ type: "ANIMAL", animalId: 5, specialCoatId: 12, decorationId: null }),
      expect.objectContaining({ type: "STATUE", animalId: 418, specialCoatId: null, decorationId: null }),
      expect.objectContaining({ type: "DECORATION", animalId: null, specialCoatId: null, decorationId: 3 }),
    ]);
  });

  test("getAllDecorationOptions returns sorted options with image path", async () => {
    prismaMock.decoration.findMany.mockResolvedValue([
      { id: 2, identifier: "snowman", texts: [{ name: "Schneemann" }], category: { identifier: "winter" } },
      { id: 1, identifier: "bench", texts: [], category: { identifier: "park" } },
    ]);
    const result = await getAllDecorationOptions("de");
    expect(result).toEqual([
      { value: "1", label: "bench", image: "/images/decorations/park/bench/image.jpg" },
      { value: "2", label: "Schneemann", image: "/images/decorations/winter/snowman/image.jpg" },
    ]);
  });
});
