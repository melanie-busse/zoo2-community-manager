"use client";

import React from "react";
import styled from "styled-components";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";
import { useRouter } from "@/i18n/routing";
import CardContainer from "@/components/page-structure/Card/CardContainer";
import CardHeaderRow from "@/components/page-structure/Card/CardHeaderRow";
import CardDivider from "@/components/page-structure/Card/CardDevider";
import { Name } from "@/components/elements/Name/Name";
import ActionGroupBadge from "@/components/ui/badges/ActionGroupBadge";
import FormattedNumber from "@/components/ui/Formatted/FormattedNumber";
import { hasMinimumRole } from "@/utils/roleUtils";
import { confirmDeleteDialog } from "@/utils/alerts";
import { deleteNpcOnClient } from "@/service/frontend/Npc";
import type { NpcItem } from "@/store/useNpcStore";

export default function NpcMobileCard({ npc }: { npc: NpcItem }) {
  const t = useTranslations("npc");
  const tCommon = useTranslations("common");
  const { data: session } = useSession();
  const router = useRouter();
  const isAdmin = hasMinimumRole(session, "Director");

  const imgSrc = `/images/npc/${npc.identifier}/image.png`;

  const handleDelete = async () => {
    const confirmed = await confirmDeleteDialog({
      title: t("form.messages.deleteTitle"),
      text: t("form.messages.confirmDelete"),
      confirmButtonText: tCommon("messages.yes_delete"),
      cancelButtonText: tCommon("messages.cancel"),
    });
    if (!confirmed) return;
    try {
      await deleteNpcOnClient(npc.id);
      toast.success(t("form.messages.deleteSuccess"));
      router.refresh();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  return (
    <CardContainer onClick={() => router.push(`/zoo/npcs/${npc.id}`)}>
      <CardHeaderRow>
        <HeaderLeft>
          <NpcImage
            src={imgSrc}
            alt={npc.localeName}
            width={48}
            height={48}
            onError={(e) => {
              const el = e.currentTarget as HTMLImageElement;
              if (el.src.endsWith(".png")) {
                el.src = el.src.replace(".png", ".jpg");
              } else if (el.src.endsWith(".jpg")) {
                el.src = el.src.replace(".jpg", ".webp");
              } else {
                el.style.display = "none";
              }
            }}
          />
          <Name>{npc.localeName}</Name>
        </HeaderLeft>
        {isAdmin && (
          <div onClick={(e) => e.stopPropagation()}>
            <ActionGroupBadge
              id={npc.id}
              onEdit={() => router.push(`/zoo/npcs/${npc.id}/edit`)}
              onDelete={handleDelete}
            />
          </div>
        )}
      </CardHeaderRow>
      <CardDivider />
      <InfoRow>
        <InfoLabel>{t("optainedFrom")}:</InfoLabel>
        <InfoValue>{npc.optainedFrom}</InfoValue>
      </InfoRow>
      <InfoRow>
        <InfoLabel>{t("popularity")}:</InfoLabel>
        <InfoValue>
          <FormattedNumber value={npc.popularity} />
        </InfoValue>
      </InfoRow>
    </CardContainer>
  );
}

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const NpcImage = styled.img`
  object-fit: contain;
  border-radius: 4px;
  flex-shrink: 0;
`;

const InfoRow = styled.div`
  display: flex;
  gap: 8px;
  font-size: 0.88rem;
`;

const InfoLabel = styled.span`
  font-weight: 600;
  color: ${({ theme }) => theme.colors.grey[100]};
`;

const InfoValue = styled.span``;
