"use client";

import React, { useState } from "react";
import styled from "styled-components";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { useRouter } from "@/i18n/routing";
import { toast } from "react-toastify";
import ActionGroupBadge from "@/components/ui/badges/ActionGroupBadge";
import { hasMinimumRole, isMayor } from "@/utils/roleUtils";
import { confirmDeleteDialog } from "@/utils/alerts";
import { deleteNpcOnClient } from "@/service/frontend/Npc";
import { FLAG_MAP, SUPPORTED_LANGUAGES } from "@/constants/languages";

interface NpcText {
  id: number;
  npcId: number;
  languageCode: string;
  name: string;
  description: string;
}

interface Npc {
  id: number;
  identifier: string;
  optainedFrom: string;
  popularity: number;
  texts: NpcText[];
}

interface Props {
  npc: Npc;
  locale: string;
}

export default function NpcDetailContent({ npc, locale }: Props) {
  const t = useTranslations("npc");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const { data: session } = useSession();
  const isAdmin = hasMinimumRole(session, "Director") || isMayor(session);

  const [imgSrc, setImgSrc] = useState(`/images/npc/${npc.identifier}/image.png`);

  const localText =
    npc.texts.find((tx) => tx.languageCode === locale) ??
    npc.texts.find((tx) => tx.languageCode === "de") ??
    npc.texts[0];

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
      router.push("/zoo/npcs");
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  return (
    <Wrapper>
      {isAdmin && (
        <TopBar>
          <ActionGroupBadge
            id={npc.id}
            onEdit={() => router.push(`/zoo/npcs/${npc.id}/edit`)}
            onDelete={handleDelete}
          />
        </TopBar>
      )}

      <HeaderCard>
        <ImageWrapper>
          <NpcImage
            src={imgSrc}
            alt={localText?.name ?? npc.identifier}
            onError={() => {
              if (imgSrc.endsWith(".png")) {
                setImgSrc(imgSrc.replace(".png", ".jpg"));
              } else if (imgSrc.endsWith(".jpg")) {
                setImgSrc(imgSrc.replace(".jpg", ".webp"));
              }
            }}
          />
        </ImageWrapper>

        <HeaderInfo>
          <NpcName>{localText?.name ?? npc.identifier}</NpcName>
          <IdentifierLabel>{npc.identifier}</IdentifierLabel>

          <StatRow>
            <StatBox>
              <StatLabel>{t("optainedFrom")}</StatLabel>
              <StatValue>{npc.optainedFrom}</StatValue>
            </StatBox>
            <StatBox>
              <StatLabel>{t("popularity")}</StatLabel>
              <StatValue>{npc.popularity}</StatValue>
            </StatBox>
          </StatRow>
        </HeaderInfo>
      </HeaderCard>

      {npc.texts.length > 0 && (
        <TranslationsCard>
          <SectionTitle>{t("form.translations")}</SectionTitle>
          <TranslationList>
            {SUPPORTED_LANGUAGES.map((lang) => {
              const tx = npc.texts.find((t) => t.languageCode === lang.code);
              if (!tx) return null;
              return (
                <TranslationItem key={lang.code}>
                  <LangHeader>
                    <span className={`fi ${FLAG_MAP[lang.code]}`} />
                    <LangCode>{lang.name}</LangCode>
                    <LangName>{tx.name}</LangName>
                  </LangHeader>
                  {tx.description && (
                    <DescriptionText>{tx.description}</DescriptionText>
                  )}
                </TranslationItem>
              );
            })}
          </TranslationList>
        </TranslationsCard>
      )}
    </Wrapper>
  );
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  box-sizing: border-box;
`;

const TopBar = styled.div`
  display: flex;
  justify-content: flex-end;
`;

const HeaderCard = styled.div`
  display: flex;
  gap: 24px;
  align-items: flex-start;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  box-sizing: border-box;

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
`;

const ImageWrapper = styled.div`
  flex-shrink: 0;
  width: 120px;
  height: 120px;
  border-radius: 10px;
  overflow: hidden;
  border: 3px solid ${({ theme }) => theme.colors.primary["600"]};
  background: rgba(0, 0, 0, 0.04);
`;

const NpcImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
`;

const HeaderInfo = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const NpcName = styled.h1`
  margin: 0;
  font-size: 1.6rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.grey[600]};
`;

const IdentifierLabel = styled.span`
  font-size: 0.82rem;
  color: ${({ theme }) => theme.colors.grey[100]};
  font-family: monospace;
`;

const StatRow = styled.div`
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 4px;
`;

const StatBox = styled.div`
  background: ${({ theme }) => theme.colors.primary[50]};
  border: 1px solid ${({ theme }) => theme.colors.primary[100]};
  border-radius: 8px;
  padding: 8px 16px;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const StatLabel = styled.span`
  font-size: 0.72rem;
  color: ${({ theme }) => theme.colors.grey[100]};
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;

const StatValue = styled.span`
  font-size: 1rem;
  font-weight: 600;
`;

const TranslationsCard = styled.div`
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  box-sizing: border-box;
`;

const SectionTitle = styled.h2`
  margin: 0 0 16px 0;
  font-size: 1.1rem;
  font-weight: 600;
`;

const TranslationList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const TranslationItem = styled.div`
  border: 1px solid #ebebeb;
  border-radius: 8px;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const LangHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const LangCode = styled.span`
  font-size: 0.75rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.grey[100]};
  min-width: 28px;
`;

const LangName = styled.span`
  font-size: 0.95rem;
  font-weight: 600;
`;

const DescriptionText = styled.p`
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.55;
  color: #444;
  white-space: pre-line;
  padding-left: 36px;
`;
