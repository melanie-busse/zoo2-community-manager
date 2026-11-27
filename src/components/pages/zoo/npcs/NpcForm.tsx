"use client";

import React, { useState } from "react";
import styled from "styled-components";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { toast } from "react-toastify";
import InfoAccordion from "@/components/page-structure/Elements/InfoAccordion";
import InputField from "@/components/ui/form/InputField";
import FormTextarea from "@/components/ui/form/Textarea";
import Label from "@/components/ui/form/Label";
import SubmitButton from "@/components/ui/form/SubmitButton";
import FormGroup from "@/components/ui/form/styling/FormGroup";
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
  const [texts, setTexts] = useState(() => {
    const map = new Map(npc?.texts.map((tx) => [tx.languageCode, tx]) ?? []);
    return languages.map((l) => ({
      languageCode: l.code,
      name: map.get(l.code)?.name ?? "",
      description: map.get(l.code)?.description ?? "",
    }));
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateText = (code: string, field: "name" | "description", value: string) => {
    setTexts((prev) =>
      prev.map((tx) => (tx.languageCode === code ? { ...tx, [field]: value } : tx)),
    );
  };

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

      <InfoAccordion title={t("form.translations")} icon="/images/icons/info.png" defaultOpen>
        <TranslationsGrid>
          {texts.map((tx) => {
            const lang = languages.find((l) => l.code === tx.languageCode);
            return (
              <LangCard key={tx.languageCode}>
                <LangHeader>{lang?.name ?? tx.languageCode}</LangHeader>
                <FormGroup>
                  <Label htmlFor={`name-${tx.languageCode}`}>{t("name")}</Label>
                  <InputField
                    id={`name-${tx.languageCode}`}
                    type="text"
                    value={tx.name}
                    onChange={(e) => updateText(tx.languageCode, "name", e.target.value)}
                  />
                </FormGroup>
                <FormTextarea
                  id={`desc-${tx.languageCode}`}
                  label={t("form.description")}
                  value={tx.description}
                  onChange={(e) => updateText(tx.languageCode, "description", e.target.value)}
                />
              </LangCard>
            );
          })}
        </TranslationsGrid>
      </InfoAccordion>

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

const TranslationsGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 10px 0;
`;

const LangCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: #f9fbf5;
  border: 1px solid #e8f0d8;
  border-radius: 8px;
  padding: 12px;
`;

const LangHeader = styled.div`
  font-weight: 700;
  font-size: 0.8rem;
  text-transform: uppercase;
  color: #5d7a2a;
  letter-spacing: 0.05em;
`;
