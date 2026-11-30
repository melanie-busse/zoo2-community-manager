"use client";

import React, { useState } from "react";
import styled from "styled-components";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { toast } from "react-toastify";
import InfoAccordion from "@/components/page-structure/Elements/InfoAccordion";
import InputField from "@/components/ui/form/InputField";
import Label from "@/components/ui/form/Label";
import SubmitButton from "@/components/ui/form/SubmitButton";
import FormGroup from "@/components/ui/form/styling/FormGroup";
import NpcTranslationSection from "@/components/ui/form/sections/NpcTranslationSection";
import { createNpcOnClient, updateNpcOnClient } from "@/service/frontend/Npc";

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
  const [optainedFrom, setOptainedFrom] = useState(npc?.optainedFrom ?? "");
  const [popularity, setPopularity] = useState(String(npc?.popularity ?? ""));
  const [texts, setTexts] = useState<{ languageCode: string; name: string; description: string }[]>(
    () => {
      const map = new Map(npc?.texts.map((tx) => [tx.languageCode, tx]) ?? []);
      return languages.map((l) => ({
        languageCode: l.code,
        name: map.get(l.code)?.name ?? "",
        description: map.get(l.code)?.description ?? "",
      }));
    },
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
          <InputField
            id="optainedFrom"
            type="text"
            value={optainedFrom}
            onChange={(e) => setOptainedFrom(e.target.value)}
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

      <SubmitButton
        label={
          isSubmitting
            ? tCommon("saving")
            : npc
              ? t("form.save_npc")
              : t("form.create_npc")
        }
        isSubmitting={isSubmitting}
      />
    </Form>
  );
}

const Form = styled.form`
  width: 100%;
`;
