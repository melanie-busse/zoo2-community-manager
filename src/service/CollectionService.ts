import "server-only";
import { prisma } from "@/lib/prisma";
import {
  Collection,
  CollectionInput,
  CollectionRequirementInput,
  CollectionRequirementType,
  RawCollection,
} from "@/types/collection";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "");
}

export async function getAllCollections(locale: string): Promise<Collection[]> {
  const collections = await prisma.collection.findMany({
    include: {
      texts: { where: { languageCode: locale } },
      region: {
        include: {
          regionTexts: { where: { languageCode: locale } },
        },
      },
      requirements: {
        orderBy: { sortOrder: "asc" },
        include: {
          animal: { include: { biome: true, animaltext: { where: { languageCode: locale } } } },
          specialCoat: {
            include: {
              specialcoatstext: { where: { languageCode: locale } },
              animal: { include: { biome: true } },
            },
          },
          decoration: {
            include: {
              texts: { where: { languageCode: locale } },
              category: true,
            },
          },
        },
      },
      rewardAnimal: {
        include: {
          biome: true,
          animaltext: { where: { languageCode: locale } },
        },
      },
      rewardSpecialCoat: {
        include: {
          specialcoatstext: { where: { languageCode: locale } },
          animal: {
            include: { biome: true },
          },
        },
      },
    },
    orderBy: [{ regionId: "asc" }, { stars: "asc" }, { id: "asc" }],
  });

  return collections.map((c) => ({
    id: c.id,
    identifier: c.identifier,
    stars: c.stars,
    region: {
      id: c.region.id,
      identifier: c.region.identifier,
      name: c.region.regionTexts[0]?.name ?? c.region.identifier,
    },
    name: c.texts[0]?.name ?? c.identifier,
    requirements: c.requirements.map((r) => ({
      id: r.id,
      type: r.type as CollectionRequirementType,
      requiredLevel: r.requiredLevel,
      itemName: r.itemName,
      sortOrder: r.sortOrder,
      animal: r.animal
        ? {
            id: r.animal.id,
            identifier: r.animal.identifier,
            name: r.animal.animaltext[0]?.animalName ?? r.animal.identifier ?? undefined,
            biome: r.animal.biome
              ? { id: r.animal.biome.id, identifier: r.animal.biome.identifier, name: "" }
              : undefined,
          }
        : null,
      decoration: r.decoration
        ? {
            id: r.decoration.id,
            identifier: r.decoration.identifier,
            name: r.decoration.texts[0]?.name ?? r.decoration.identifier,
            category: { identifier: r.decoration.category.identifier },
          }
        : null,
      specialCoat: r.specialCoat
        ? {
            id: r.specialCoat.id,
            animalId: r.specialCoat.animalId,
            identifier: r.specialCoat.identifier,
            releaseDate: r.specialCoat.releaseDate,
            specialcoatstext: r.specialCoat.specialcoatstext,
            animal: r.specialCoat.animal
              ? {
                  id: r.specialCoat.animal.id,
                  identifier: r.specialCoat.animal.identifier,
                  biome: r.specialCoat.animal.biome
                    ? { id: r.specialCoat.animal.biome.id, identifier: r.specialCoat.animal.biome.identifier, name: "" }
                    : undefined,
                }
              : undefined,
          }
        : null,
    })),
    rewardAnimal: c.rewardAnimal
      ? {
          id: c.rewardAnimal.id,
          identifier: c.rewardAnimal.identifier,
          name: c.rewardAnimal.animaltext[0]?.animalName ?? c.rewardAnimal.identifier ?? "",
          biome: c.rewardAnimal.biome
            ? { id: c.rewardAnimal.biome.id, identifier: c.rewardAnimal.biome.identifier, name: "" }
            : undefined,
        }
      : null,
    rewardSpecialCoat:
      c.rewardSpecialCoat && c.rewardSpecialCoatId !== 0
        ? {
            id: c.rewardSpecialCoat.id,
            animalId: c.rewardSpecialCoat.animalId,
            identifier: c.rewardSpecialCoat.identifier,
            releaseDate: c.rewardSpecialCoat.releaseDate,
            specialcoatstext: c.rewardSpecialCoat.specialcoatstext,
            animal: c.rewardSpecialCoat.animal
              ? {
                  id: c.rewardSpecialCoat.animal.id,
                  identifier: c.rewardSpecialCoat.animal.identifier,
                  biome: c.rewardSpecialCoat.animal.biome
                    ? { id: c.rewardSpecialCoat.animal.biome.id, identifier: c.rewardSpecialCoat.animal.biome.identifier, name: "" }
                    : undefined,
                }
              : undefined,
          }
        : null,
  }));
}

/** Old rows store 0 instead of NULL for an empty reference. */
const idOrNull = (id: number | null) => (id ? id : null);

function toRequirementInput(r: {
  id: number;
  type: string;
  animalId: number | null;
  specialCoatId: number | null;
  decorationId: number | null;
  requiredLevel: number | null;
  sortOrder: number;
}): CollectionRequirementInput & { id: number } {
  return {
    id: r.id,
    type: r.type as CollectionRequirementType,
    animalId: idOrNull(r.animalId),
    specialCoatId: idOrNull(r.specialCoatId),
    decorationId: idOrNull(r.decorationId),
    requiredLevel: r.requiredLevel ?? null,
    sortOrder: r.sortOrder,
  };
}

export async function getAllCollectionsForAdmin(): Promise<RawCollection[]> {
  const collections = await prisma.collection.findMany({
    include: {
      texts: { select: { languageCode: true, name: true } },
      requirements: {
        select: {
          id: true,
          type: true,
          animalId: true,
          specialCoatId: true,
          decorationId: true,
          requiredLevel: true,
          sortOrder: true,
        },
        orderBy: { sortOrder: "asc" },
      },
    },
    orderBy: [{ regionId: "asc" }, { stars: "asc" }, { id: "asc" }],
  });

  return collections.map((c) => ({
    id: c.id,
    identifier: c.identifier,
    stars: c.stars,
    regionId: c.regionId,
    rewardAnimalId: c.rewardAnimalId ?? null,
    rewardSpecialCoatId: c.rewardSpecialCoatId ?? null,
    texts: c.texts.map((t) => ({ languageCode: t.languageCode, name: t.name })),
    requirements: c.requirements.map(toRequirementInput),
  }));
}

export async function getCollectionForAdmin(id: number): Promise<RawCollection | null> {
  const c = await prisma.collection.findUnique({
    where: { id },
    include: {
      texts: { select: { languageCode: true, name: true } },
      requirements: {
        select: {
          id: true,
          type: true,
          animalId: true,
          specialCoatId: true,
          decorationId: true,
          requiredLevel: true,
          sortOrder: true,
        },
        orderBy: { sortOrder: "asc" },
      },
    },
  });
  if (!c) return null;
  return {
    id: c.id,
    identifier: c.identifier,
    stars: c.stars,
    regionId: c.regionId,
    rewardAnimalId: c.rewardAnimalId ?? null,
    rewardSpecialCoatId: c.rewardSpecialCoatId ?? null,
    texts: c.texts.map((t) => ({ languageCode: t.languageCode, name: t.name })),
    requirements: c.requirements.map(toRequirementInput),
  };
}

export async function getAllSpecialCoatVariants(
  locale: string,
): Promise<{ value: string; label: string; image: string; animalId: number }[]> {
  const rows = await prisma.specialCoatsText.findMany({
    where: { languageCode: locale, color: { not: "" } },
    select: {
      color: true,
      name: true,
      specialcoat: {
        select: {
          id: true,
          identifier: true,
          animalId: true,
          animal: {
            select: {
              animaltext: { where: { languageCode: locale }, select: { animalName: true } },
              identifier: true,
              biome: { select: { identifier: true } },
            },
          },
        },
      },
    },
    orderBy: { color: "asc" },
  });

  return rows
    .filter((r) => r.color)
    .map((r) => {
      const animalIdentifier = r.specialcoat.animal.identifier ?? "";
      const biomeIdentifier = r.specialcoat.animal.biome?.identifier ?? "";
      const coatFolder = r.specialcoat.identifier ? r.specialcoat.identifier.slice(animalIdentifier.length + 1) : "";
      const image =
        biomeIdentifier && animalIdentifier && coatFolder
          ? `/images/animals/${biomeIdentifier}/${animalIdentifier}/specialcoats/${coatFolder}/image.jpg`
          : "/images/placeholder.jpg";
      const animalName = r.specialcoat.animal.animaltext[0]?.animalName ?? animalIdentifier;
      return {
        value: String(r.specialcoat.id),
        label: `${animalName} – ${r.color}`,
        image,
        animalId: r.specialcoat.animalId,
      };
    })
    .sort((a, b) => a.label.localeCompare(b.label));
}

export async function getAllDecorationOptions(
  locale: string,
): Promise<{ value: string; label: string; image: string }[]> {
  const decorations = await prisma.decoration.findMany({
    include: {
      texts: { where: { languageCode: locale } },
      category: { select: { identifier: true } },
    },
  });

  return decorations
    .map((d) => ({
      value: String(d.id),
      label: d.texts[0]?.name ?? d.identifier,
      image: `/images/decorations/${d.category.identifier}/${d.identifier}/image.jpg`,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

export async function createCollection(data: CollectionInput): Promise<{ id: number }> {
  const identifier = slugify(data.texts[0]?.name ?? "collection");

  return prisma.$transaction(async (tx) => {
    const collection = await tx.collection.create({
      data: {
        identifier,
        stars: data.stars,
        regionId: data.regionId,
        rewardAnimalId: data.rewardAnimalId,
        rewardSpecialCoatId: data.rewardSpecialCoatId,
      },
    });

    if (data.texts.length > 0) {
      await tx.collectionText.createMany({
        data: data.texts
          .filter((t) => t.name.trim())
          .map((t) => ({ collectionId: collection.id, languageCode: t.languageCode, name: t.name.trim() })),
      });
    }

    if (data.requirements.length > 0) {
      await tx.collectionRequirement.createMany({
        data: data.requirements.map((r) => ({
          collectionId: collection.id,
          type: r.type,
          animalId: r.animalId,
          specialCoatId: r.specialCoatId,
          decorationId: r.decorationId,
          requiredLevel: r.requiredLevel,
          sortOrder: r.sortOrder,
          itemName: "",
        })),
      });
    }

    return { id: collection.id };
  });
}

type RequirementRef = Pick<
  CollectionRequirementInput,
  "type" | "animalId" | "specialCoatId" | "decorationId" | "requiredLevel"
>;

/** Identifies what a requirement asks for, independent of level and position. */
function requirementKey(r: RequirementRef): string {
  if (r.type === "DECORATION") return `DECORATION:${idOrNull(r.decorationId)}`;
  if (r.type === "ANIMAL" && r.specialCoatId) return `COAT:${r.specialCoatId}`;
  return `${r.type}:${idOrNull(r.animalId)}`;
}

/**
 * Finds the stored row for each submitted requirement (undefined = new).
 * Rows with the same level are matched first, so that the same item required
 * at several levels keeps the right row.
 */
function matchRequirements<T extends RequirementRef>(
  existing: T[],
  submitted: CollectionRequirementInput[],
): (T | undefined)[] {
  const unused = new Set(existing);
  const matches: (T | undefined)[] = submitted.map(() => undefined);

  for (const sameLevel of [true, false]) {
    submitted.forEach((r, i) => {
      if (matches[i]) return;
      const match = [...unused].find(
        (e) =>
          requirementKey(e) === requirementKey(r) &&
          (!sameLevel || (e.requiredLevel ?? null) === (r.requiredLevel ?? null)),
      );
      if (!match) return;
      matches[i] = match;
      unused.delete(match);
    });
  }
  return matches;
}

export async function updateCollection(id: number, data: CollectionInput): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.collection.update({
      where: { id },
      data: {
        stars: data.stars,
        regionId: data.regionId,
        rewardAnimalId: data.rewardAnimalId,
        rewardSpecialCoatId: data.rewardSpecialCoatId,
      },
    });

    await tx.collectionText.deleteMany({ where: { collectionId: id } });

    if (data.texts.length > 0) {
      await tx.collectionText.createMany({
        data: data.texts
          .filter((t) => t.name.trim())
          .map((t) => ({ collectionId: id, languageCode: t.languageCode, name: t.name.trim() })),
      });
    }

    // Member progress (zooinventorycollection) points to the requirement ids,
    // so unchanged requirements must keep their row instead of being recreated.
    const existing = await tx.collectionRequirement.findMany({
      where: { collectionId: id },
      orderBy: { sortOrder: "asc" },
    });
    const matches = matchRequirements(existing, data.requirements);
    const keptIds = new Set(matches.map((m) => m?.id));
    const removedIds = existing.filter((e) => !keptIds.has(e.id)).map((e) => e.id);

    if (removedIds.length > 0) {
      await tx.collectionRequirement.deleteMany({ where: { id: { in: removedIds } } });
    }

    for (const [i, r] of data.requirements.entries()) {
      const match = matches[i];
      if (!match) continue;
      await tx.collectionRequirement.update({
        where: { id: match.id },
        data: {
          animalId: r.animalId,
          specialCoatId: r.specialCoatId,
          decorationId: r.decorationId,
          requiredLevel: r.requiredLevel,
          sortOrder: r.sortOrder,
        },
      });
    }

    const added = data.requirements.filter((_, i) => !matches[i]);
    if (added.length > 0) {
      await tx.collectionRequirement.createMany({
        data: added.map((r) => ({
          collectionId: id,
          type: r.type,
          animalId: r.animalId,
          specialCoatId: r.specialCoatId,
          decorationId: r.decorationId,
          requiredLevel: r.requiredLevel,
          sortOrder: r.sortOrder,
          itemName: "",
        })),
      });
    }
  });
}

export async function deleteCollection(id: number): Promise<void> {
  await prisma.collection.delete({ where: { id } });
}
