"use client";

import React, { useState } from "react";
import styled from "styled-components";
import { useTranslations } from "next-intl";
import { updateNpcInventoryOnClient } from "@/service/frontend/NpcInventory";

interface NpcEntry {
  npc: {
    id: number;
    identifier: string;
    localeName: string;
  };
  inventory: { owned: boolean } | null;
}

interface Props {
  data: NpcEntry[];
}

export default function NpcInventoryContent({ data }: Props) {
  const t = useTranslations("npc");

  const [ownedMap, setOwnedMap] = useState<Map<number, boolean>>(() => {
    const map = new Map<number, boolean>();
    data.forEach(({ npc, inventory }) => {
      map.set(npc.id, inventory?.owned ?? false);
    });
    return map;
  });

  function handleToggle(npcId: number, value: boolean) {
    setOwnedMap((prev) => {
      const next = new Map(prev);
      next.set(npcId, value);
      return next;
    });

    updateNpcInventoryOnClient(npcId, value).catch((err) => {
      console.error("[NpcInventoryContent] Failed to save:", err);
    });
  }

  return (
    <Card>
      {data.map(({ npc }) => {
        const owned = ownedMap.get(npc.id) ?? false;
        return (
          <Row key={npc.id}>
            <LeftSide>
              <NpcImage
                src={`/images/npc/${npc.identifier}/image.png`}
                alt={npc.localeName}
                onError={(e) => {
                  const el = e.currentTarget as HTMLImageElement;
                  if (el.src.endsWith(".png")) {
                    el.src = el.src.replace(".png", ".jpg");
                  } else if (el.src.endsWith(".jpg")) {
                    el.src = el.src.replace(".jpg", ".webp");
                  } else {
                    el.style.visibility = "hidden";
                  }
                }}
              />
              <NpcName>{npc.localeName}</NpcName>
            </LeftSide>
            <CheckboxLabel>
              <input
                type="checkbox"
                checked={owned}
                onChange={(e) => handleToggle(npc.id, e.target.checked)}
              />
            </CheckboxLabel>
          </Row>
        );
      })}
    </Card>
  );
}

const Card = styled.div`
  background: white;
  border-radius: 12px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  border-bottom: 1px solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
`;

const LeftSide = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const NpcImage = styled.img`
  width: 36px;
  height: 36px;
  object-fit: contain;
  border-radius: 4px;
  flex-shrink: 0;
  border: 2px solid ${({ theme }) => theme.colors.primary["600"]};
`;

const NpcName = styled.span`
  font-size: 0.9rem;
  font-weight: 500;
`;

const CheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  cursor: pointer;

  input[type="checkbox"] {
    width: 18px;
    height: 18px;
    cursor: pointer;
    accent-color: ${({ theme }) => theme.colors.primary["600"]};
  }
`;
