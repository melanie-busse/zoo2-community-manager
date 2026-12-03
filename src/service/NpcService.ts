import prisma from "@/lib/prisma";

export async function getAllNpcs(locale: string = "de") {
  const result = await prisma.npc.findMany({
    include: {
      texts: { where: { languageCode: locale } },
    },
    orderBy: { popularity: "desc" },
  });

  return result.map((npc) => ({
    ...npc,
    localeName: npc.texts[0]?.name ?? npc.identifier,
  }));
}

export async function getNpcById(id: number) {
  return prisma.npc.findUnique({
    where: { id },
    include: { texts: true },
  });
}

interface NpcTextInput {
  languageCode: string;
  name: string;
  description: string;
}

interface NpcPayload {
  identifier: string;
  optainedFrom: string;
  popularity: number;
  texts: NpcTextInput[];
}

export async function createNpc(data: NpcPayload) {
  const created = await prisma.npc.create({
    data: {
      identifier: data.identifier,
      optainedFrom: data.optainedFrom,
      popularity: data.popularity,
      texts: {
        create: data.texts.map((tx) => ({
          languageCode: tx.languageCode,
          name: tx.name,
          description: tx.description,
        })),
      },
    },
  });
  return { id: created.id };
}

export async function updateNpc(id: number, data: NpcPayload) {
  await prisma.npc.update({
    where: { id },
    data: {
      identifier: data.identifier,
      optainedFrom: data.optainedFrom,
      popularity: data.popularity,
      texts: {
        // Remove translations whose language was removed in the form
        deleteMany: {
          languageCode: { notIn: data.texts.map((tx) => tx.languageCode) },
        },
        upsert: data.texts.map((tx) => ({
          where: { npcId_languageCode: { npcId: id, languageCode: tx.languageCode } },
          create: { languageCode: tx.languageCode, name: tx.name, description: tx.description },
          update: { name: tx.name, description: tx.description },
        })),
      },
    },
  });
}

export async function deleteNpc(id: number) {
  await prisma.npc.delete({ where: { id } });
}
