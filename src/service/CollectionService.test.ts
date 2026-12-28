import { describe, test, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const txMock = {
  collection: { create: vi.fn(), update: vi.fn() },
  collectionText: { deleteMany: vi.fn(), createMany: vi.fn() },
  collectionRequirement: { findMany: vi.fn(), update: vi.fn(), deleteMany: vi.fn(), createMany: vi.fn() },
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

const animalReq = (animalId: number, requiredLevel: number | null, sortOrder: number) => ({
  type: "ANIMAL" as const,
  animalId,
  specialCoatId: null,
  decorationId: null,
  requiredLevel,
  sortOrder,
});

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
    txMock.collectionRequirement.findMany.mockResolvedValue([]);
    txMock.collectionRequirement.update.mockResolvedValue({});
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

  test("updateCollection recreates texts and adds new requirements", async () => {
    await updateCollection(7, baseInput);
    expect(txMock.collectionText.deleteMany).toHaveBeenCalledWith({ where: { collectionId: 7 } });
    expect(txMock.collectionRequirement.deleteMany).not.toHaveBeenCalled();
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

  describe("updateCollection keeps member progress", () => {
    const updatedIds = () =>
      txMock.collectionRequirement.update.mock.calls.map(([args]) => [args.where.id, args.data.requiredLevel]);

    test("unchanged requirements keep their row when only the name changes", async () => {
      // Old rows store 0 instead of NULL for empty references
      txMock.collectionRequirement.findMany.mockResolvedValue([
        { id: 100, ...animalReq(5, 3, 0), specialCoatId: 0, decorationId: 0 },
        { id: 101, ...animalReq(5, null, 1), specialCoatId: 12, decorationId: 0 },
        { id: 102, ...animalReq(418, null, 2), type: "STATUE" },
        { id: 103, ...animalReq(0, null, 3), type: "DECORATION", decorationId: 3 },
      ]);
      await updateCollection(7, {
        ...baseInput,
        texts: [{ languageCode: "de", name: "Neuer Name" }],
        requirements: [
          animalReq(5, 3, 0),
          { ...animalReq(5, null, 1), specialCoatId: 12 },
          { ...animalReq(418, null, 2), type: "STATUE" },
          { ...animalReq(0, null, 3), type: "DECORATION", animalId: null, decorationId: 3 },
        ],
      });
      expect(updatedIds().map(([id]) => id)).toEqual([100, 101, 102, 103]);
      expect(txMock.collectionRequirement.deleteMany).not.toHaveBeenCalled();
      expect(txMock.collectionRequirement.createMany).not.toHaveBeenCalled();
    });

    test("only removed requirements are deleted and only new ones created", async () => {
      txMock.collectionRequirement.findMany.mockResolvedValue([
        { id: 100, ...animalReq(5, 3, 0) },
        { id: 101, ...animalReq(6, 3, 1) },
      ]);
      await updateCollection(7, {
        ...baseInput,
        requirements: [animalReq(9, null, 0), animalReq(5, 8, 1)],
      });
      expect(txMock.collectionRequirement.deleteMany).toHaveBeenCalledWith({ where: { id: { in: [101] } } });
      expect(txMock.collectionRequirement.update).toHaveBeenCalledTimes(1);
      expect(txMock.collectionRequirement.update).toHaveBeenCalledWith({
        where: { id: 100 },
        data: expect.objectContaining({ requiredLevel: 8, sortOrder: 1 }),
      });
      expect(txMock.collectionRequirement.createMany.mock.calls[0][0].data).toEqual([
        expect.objectContaining({ collectionId: 7, animalId: 9 }),
      ]);
    });

    test("same animal at several levels keeps the right row", async () => {
      txMock.collectionRequirement.findMany.mockResolvedValue([
        { id: 100, ...animalReq(5, 10, 0) },
        { id: 101, ...animalReq(5, 20, 1) },
      ]);
      await updateCollection(7, {
        ...baseInput,
        requirements: [animalReq(5, 15, 0), animalReq(5, 10, 1)],
      });
      expect(updatedIds()).toEqual([[101, 15], [100, 10]]);
    });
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
