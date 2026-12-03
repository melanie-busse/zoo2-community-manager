import "server-only";
import prisma from "@/lib/prisma";
import { PremiumVipType, type PremiumVipAnimalEntry } from "@prisma/client";

export type PremiumVipAnimalEntryWithAnimal = PremiumVipAnimalEntry & {
  animal: {
    id: number;
    identifier: string | null;
    localeName: string;
    biome: {
      identifier: string;
      localeName: string;
    } | null;
  } | null;
  npc: {
    id: number;
    identifier: string;
    localeName: string;
  } | null;
};

export type BonusAnimalFormAnimal = {
  id: number;
  name: string;
  identifier: string | null;
  image?: string;
};

export type BonusAnimalFormNpc = { id: number; name: string; identifier: string; image: string };

export type BonusAnimalCreateInput = {
  type: PremiumVipType;
  identifier: string;
  startDate: string | null;
  endDate: string | null;
  animalId: number | null;
  npcId: number | null;
  isNpc: boolean;
};

export type BonusAnimalUpdateInput = BonusAnimalCreateInput;

function animalInclude(locale: string) {
  return {
    animal: {
      select: {
        id: true,
        identifier: true,
        animaltext: { where: { languageCode: locale } },
        biome: {
          select: {
            identifier: true,
            biomestext: { where: { languageCode: locale } },
          },
        },
      },
    },
    npc: {
      select: {
        id: true,
        identifier: true,
        texts: { where: { languageCode: locale } },
      },
    },
  };
}

function mapToEntry(raw: any, locale: string): PremiumVipAnimalEntryWithAnimal {
  const animal = raw.animal
    ? (() => {
        const animalText =
          raw.animal.animaltext.find((t: any) => t.languageCode === locale) ??
          raw.animal.animaltext[0];
        const biomeText =
          raw.animal.biome?.biomestext?.find((t: any) => t.languageCode === locale) ??
          raw.animal.biome?.biomestext?.[0];
        return {
          id: raw.animal.id,
          identifier: raw.animal.identifier,
          localeName: animalText?.animalName ?? "",
          biome: raw.animal.biome
            ? {
                identifier: raw.animal.biome.identifier,
                localeName: biomeText?.biomeName ?? "",
              }
            : null,
        };
      })()
    : null;

  const npc = raw.npc
    ? {
        id: raw.npc.id,
        identifier: raw.npc.identifier,
        localeName: raw.npc.texts[0]?.name ?? raw.npc.identifier,
      }
    : null;

  return { ...raw, animal, npc };
}

export async function getPremiumVipAnimals(
  type: PremiumVipType,
  options: {
    animalName?: string;
    year?: number;
    page: number;
    pageSize: number;
  },
  locale = "de",
): Promise<{ entries: PremiumVipAnimalEntryWithAnimal[]; total: number }> {
  const { animalName, year, page, pageSize } = options;

  const where: Record<string, unknown> = { type };
  if (animalName) {
    where.identifier = { contains: animalName };
  }
  if (year !== undefined) {
    where.startDate = {
      gte: new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0)),
      lt: new Date(Date.UTC(year + 1, 0, 1, 0, 0, 0, 0)),
    };
  }

  const skip = (page - 1) * pageSize;

  const [rows, total] = await Promise.all([
    prisma.premiumVipAnimalEntry.findMany({
      where,
      orderBy: [{ startDate: "desc" }, { id: "desc" }],
      include: animalInclude(locale),
      skip,
      take: pageSize,
    }),
    prisma.premiumVipAnimalEntry.count({ where }),
  ]);

  return { entries: rows.map((r) => mapToEntry(r, locale)), total };
}

export async function getAvailableYears(type: PremiumVipType): Promise<number[]> {
  const rows = await prisma.premiumVipAnimalEntry.findMany({
    where: {
      type,
      startDate: { not: null },
    },
    select: { startDate: true },
    distinct: ["startDate"],
  });

  const years = new Set<number>();
  for (const row of rows) {
    if (row.startDate) {
      years.add(row.startDate.getUTCFullYear());
    }
  }

  return Array.from(years).sort((a, b) => b - a);
}

export async function getEntryById(
  id: number,
  locale = "de",
): Promise<PremiumVipAnimalEntryWithAnimal | null> {
  const row = await prisma.premiumVipAnimalEntry.findUnique({
    where: { id },
    include: animalInclude(locale),
  });
  if (!row) return null;
  return mapToEntry(row, locale);
}

export async function getAllAnimalsForBonusForm(locale: string): Promise<BonusAnimalFormAnimal[]> {
  const animals = await prisma.animal.findMany({
    include: {
      animaltext: { where: { languageCode: locale } },
      biome: { select: { identifier: true } },
    },
    orderBy: { id: "asc" },
  });
  return animals
    .map((a) => ({
      id: a.id,
      name: a.animaltext[0]?.animalName ?? "",
      identifier: a.identifier ?? null,
      image:
        a.biome?.identifier && a.identifier
          ? `/images/animals/${a.biome.identifier}/${a.identifier}/image.jpg`
          : undefined,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getAllNpcsForBonusForm(locale: string): Promise<BonusAnimalFormNpc[]> {
  const npcs = await prisma.npc.findMany({
    include: { texts: { where: { languageCode: locale } } },
  });
  return npcs
    .map((n) => ({
      id: n.id,
      name: n.texts[0]?.name ?? n.identifier,
      identifier: n.identifier,
      image: `/images/npc/${n.identifier}/image.png`,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function createEntry(data: BonusAnimalCreateInput): Promise<{ id: number }> {
  const row = await prisma.premiumVipAnimalEntry.create({
    data: {
      type: data.type,
      identifier: data.identifier,
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      animalId: data.animalId,
      npcId: data.npcId,
      isNpc: data.isNpc,
    },
  });
  return { id: row.id };
}

export async function updateEntry(
  id: number,
  data: BonusAnimalUpdateInput,
): Promise<{ id: number }> {
  const row = await prisma.premiumVipAnimalEntry.update({
    where: { id },
    data: {
      type: data.type,
      identifier: data.identifier,
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      animalId: data.animalId,
      npcId: data.npcId,
      isNpc: data.isNpc,
    },
  });
  return { id: row.id };
}

export async function deleteEntry(id: number): Promise<void> {
  await prisma.premiumVipAnimalEntry.delete({ where: { id } });
}
