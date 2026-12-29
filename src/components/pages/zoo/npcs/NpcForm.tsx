"use client";

import React, { useState } from "react";
import styled from "styled-components";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { toast } from "react-toastify";
import InfoAccordion from "@/components/page-structure/Elements/InfoAccordion";
import InputField from "@/components/ui/form/InputField";
import Label from "@/components/ui/form/Label";
import Selectbox from "@/components/ui/form/Selectbox";
import SubmitButton from "@/components/ui/form/SubmitButton";
import FormGroup from "@/components/ui/form/styling/FormGroup";
import NpcTranslationSection from "@/components/ui/form/sections/NpcTranslationSection";
import { createNpcOnClient, updateNpcOnClient } from "@/service/frontend/Npc";
import { getNpcSourceOptions, normalizeNpcSource } from "@/utils/NpcUtil";

/** The database columns for the name and description hold no more than this. */
const MAX_TEXT_LENGTH = 191;

interface Language {
  code: string;
  name: string;
}

interface NpcDetail {
  id: number;
  identifier: string;
  optainedFrom: string;
  popularity: number;
  texts: { languageCode: string; name: string; description: string }[];
}

interface Props {
  npc?: NpcDetail;
  languages: Language[];
}

export default function NpcForm({ npc, languages }: Props) {
  const t = useTranslations("npc");
  const tCommon = useTranslations("common");
  const router = useRouter();

  const [identifier, setIdentifier] = useState(npc?.identifier ?? "");
  const [optainedFrom, setOptainedFrom] = useState(normalizeNpcSource(npc?.optainedFrom ?? ""));
  const [popularity, setPopularity] = useState(String(npc?.popularity ?? ""));
  const [texts, setTexts] = useState<{ languageCode: string; name: string; description: string }[]>(
    () =>
      (npc?.texts ?? [])
        // The old form stored an empty row for every language; don't show those as translations.
        .filter((tx) => tx.name || tx.description)
        .map((tx) => ({
          languageCode: tx.languageCode,
          name: tx.name ?? "",
          description: tx.description ?? "",
        })),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!identifier.trim()) {
      toast.warn(t("form.messages.requiredIdentifier"));
      return;
    }
    if (!optainedFrom.trim()) {
      toast.warn(t("form.messages.requiredOptainedFrom"));
      return;
    }
    const popularityNum = parseInt(popularity, 10);
    if (isNaN(popularityNum)) {
      toast.warn(t("form.messages.requiredPopularity"));
      return;
    }
    const tooLong = texts.filter(
      (tx) => tx.name.length > MAX_TEXT_LENGTH || tx.description.length > MAX_TEXT_LENGTH,
    );
    if (tooLong.length > 0) {
      toast.warn(
        t("form.messages.textTooLong", {
          max: MAX_TEXT_LENGTH,
          languages: tooLong.map((tx) => tx.languageCode.toUpperCase()).join(", "),
        }),
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const data = { identifier, optainedFrom, popularity: popularityNum, texts };
      if (npc?.id) {
        await updateNpcOnClient(npc.id, data);
        toast.success(t("form.messages.editSuccess"));
      } else {
        await createNpcOnClient(data);
        toast.success(t("form.messages.createSuccess"));
      }
      router.push("/zoo/npcs");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      <InfoAccordion title={t("form.basic_info")} icon="/images/icons/info.png" defaultOpen>
        <FormGroup>
          <Label htmlFor="identifier">{t("identifier")}</Label>
          <InputField
            id="identifier"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            disabled={!!npc}
          />
        </FormGroup>
        <FormGroup>
          <Label htmlFor="optainedFrom">{t("optainedFrom")}</Label>
          <Selectbox
            id="optainedFrom"
            value={optainedFrom}
            onChange={(e) => setOptainedFrom(e.target.value)}
            options={getNpcSourceOptions(t, npc?.optainedFrom)}
            placeholder={tCommon("pleaseSelect")}
          />
        </FormGroup>
        <FormGroup>
          <Label htmlFor="popularity">{t("popularity")}</Label>
          <InputField
            id="popularity"
            type="number"
            value={popularity}
            onChange={(e) => setPopularity(e.target.value)}
          />
        </FormGroup>
      </InfoAccordion>

      <NpcTranslationSection texts={texts} setTexts={setTexts} dbLanguages={languages} />

      <ButtonRow>
        <SubmitButton
          label={isSubmitting ? tCommon("saving") : tCommon("save")}
          isSubmitting={isSubmitting}
        />
        <CancelButton type="button" onClick={() => router.push("/zoo/npcs")}>
          {tCommon("messages.cancel")}
        </CancelButton>
      </ButtonRow>
    </Form>
  );
}

const Form = styled.form`
  width: 100%;
`;

const ButtonRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
`;

const CancelButton = styled.button`
  padding: 12px 20px;
  border: 2px solid ${({ theme }) => theme.colors.white[100]};
  border-radius: 10px;
  background: transparent;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.grey[100]};
  &:hover {
    border-color: ${({ theme }) => theme.colors.primary[500]};
    color: ${({ theme }) => theme.colors.primary[500]};
  }
`;
