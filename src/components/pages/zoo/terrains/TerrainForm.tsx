"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { toast } from "react-toastify";

import styled from "styled-components";
import { createTerrainOnClient, updateTerrainOnClient } from "@/service/frontend/Terrain";
import InfoAccordion from "@/components/page-structure/Elements/InfoAccordion";
import InputField from "@/components/ui/form/InputField";
import Label from "@/components/ui/form/Label";
import SubmitButton from "@/components/ui/form/SubmitButton";
import SectionColumn from "@/components/ui/form/styling/SectionColumn";
import FormGroup from "@/components/ui/form/styling/FormGroup";
import DynamicRowInput from "@/components/ui/form/DynamicRowInput";
import { FLAG_MAP } from "@/constants/languages";

interface Language {
  code: string;
  name: string;
}

interface TerrainFormProps {
  terrain?: {
    id: number;
    identifier: string;
    terrainTexts: { languageCode: string; name: string }[];
  };
  languages: Language[];
}

export default function TerrainForm({ terrain, languages }: TerrainFormProps) {
  const t = useTranslations("terrain");
  const tCommon = useTranslations("common");
  const router = useRouter();

  const [identifier, setIdentifier] = useState(terrain?.identifier ?? "");
  const [terrainTexts, setTerrainTexts] = useState<{ languageCode: string; name: string }[]>(() =>
    (terrain?.terrainTexts ?? []).map((tt) => ({ languageCode: tt.languageCode, name: tt.name ?? "" })),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const languageOptions = languages.map((l) => ({
    value: l.code,
    label: l.name,
    icon: FLAG_MAP[l.code] || "fi-un",
  }));
  const allLanguagesUsed =
    languageOptions.length > 0 && terrainTexts.length >= languageOptions.length;

  const onAddText = () => {
    const usedCodes = terrainTexts.map((tt) => tt.languageCode);
    const next = languageOptions.find((opt) => !usedCodes.includes(opt.value));
    if (next) {
      setTerrainTexts((prev) => [...prev, { languageCode: next.value, name: "" }]);
    }
  };
  const onRemoveText = (id: number | string) =>
    setTerrainTexts((prev) => prev.filter((tt) => tt.languageCode !== id));
  const onChangeText = (id: number | string, field: string, val: string) =>
    setTerrainTexts((prev) =>
      prev.map((tt) => (tt.languageCode === id ? { ...tt, [field]: val } : tt)),
    );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!identifier.trim()) {
      toast.warn(t("form.messages.requiredIdentifier"));
      return;
    }

    setIsSubmitting(true);
    try {
      const data = { identifier, terrainTexts };
      if (terrain?.id) {
        await updateTerrainOnClient(terrain.id, data);
      } else {
        await createTerrainOnClient(data);
      }
      toast.success(terrain?.id ? t("form.messages.editSuccess") : t("form.messages.createSuccess"));
      router.push("/zoo/terrains");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      <InfoAccordion title={t("form.basic_info")} icon="/images/icons/info.png" defaultOpen>
        <SectionColumn>
          <FormGroup>
            <Label htmlFor="identifier">{t("identifier")}</Label>
            <InputField
              id="identifier"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
            />
          </FormGroup>
        </SectionColumn>
      </InfoAccordion>

      <InfoAccordion title={t("form.translations")} icon="/images/icons/info.png" defaultOpen>
        <SectionColumn>
          <DynamicRowInput
            rows={terrainTexts.map((tt) => ({ id: tt.languageCode, languageCode: tt.languageCode, name: tt.name }))}
            columns={[
              { key: "languageCode", label: t("form.language"), type: "select", $flex: 0.5, options: languageOptions },
              { key: "name", label: t("name"), type: "text", $flex: 1, placeholder: t("name") },
            ]}
            onAdd={onAddText}
            onRemove={onRemoveText}
            onChange={onChangeText}
            disabledAdd={allLanguagesUsed}
          />
        </SectionColumn>
      </InfoAccordion>

      <ButtonRow>
        <SubmitButton
          label={isSubmitting ? tCommon("saving") : tCommon("save")}
          isSubmitting={isSubmitting}
        />
        <CancelButton type="button" onClick={() => router.push("/zoo/terrains")}>
          {tCommon("messages.cancel")}
        </CancelButton>
      </ButtonRow>
    </Form>
  );
}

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

const Form = styled.form`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px 0;
`;
