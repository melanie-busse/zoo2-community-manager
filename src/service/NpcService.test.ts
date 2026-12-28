import { vi, describe, test, expect, beforeEach } from "vitest";
import prisma from "@/lib/prisma";

import { updateNpc } from "./NpcService";

vi.mock("@/lib/prisma", () => ({
  default: {
    npc: {
      update: vi.fn(),
    },
  },
}));

describe("updateNpc", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("löscht Übersetzungen entfernter Sprachen und upsertet die übrigen", async () => {
    vi.mocked(prisma.npc.update).mockResolvedValue({} as any);

    await updateNpc(9, {
      identifier: "zookeeper",
      optainedFrom: "Shop",
      popularity: 20,
      texts: [{ languageCode: "de", name: "Tierpfleger", description: "" }],
    });

    const arg = vi.mocked(prisma.npc.update).mock.calls[0][0] as any;
    expect(arg.where).toEqual({ id: 9 });
    expect(arg.data.texts.deleteMany).toEqual({ languageCode: { notIn: ["de"] } });
    expect(arg.data.texts.upsert).toHaveLength(1);
    expect(arg.data.texts.upsert[0].where).toEqual({
      npcId_languageCode: { npcId: 9, languageCode: "de" },
    });
  });
});
