import "server-only";
import prisma from "@/lib/prisma";

export interface NpcInventoryData {
  owned: boolean;
}

export async function getNpcsWithInventory(userId: number, locale: string) {
  const [npcs, inventoryRows] = await Promise.all([
    prisma.npc.findMany({
      include: { texts: { where: { languageCode: locale } } },
      orderBy: { popularity: "desc" },
    }),
    prisma.zooInventoryNpc.findMany({ where: { userid: userId } }),
  ]);

  const inventoryMap = new Map(inventoryRows.map((r) => [r.npcId, r]));

  return npcs.map((npc) => {
    const row = inventoryMap.get(npc.id) ?? null;
    return {
      npc: {
        id: npc.id,
        identifier: npc.identifier,
        localeName: npc.texts[0]?.name ?? npc.identifier,
      },
      inventory: row ? { owned: row.owned } : null,
    };
  });
}

export async function upsertNpcInventory(
  userId: number,
  npcId: number,
  owned: boolean,
): Promise<void> {
  await prisma.zooInventoryNpc.upsert({
    where: { userid_npcId: { userid: userId, npcId } },
    create: { userid: userId, npcId, owned },
    update: { owned },
  });
}
