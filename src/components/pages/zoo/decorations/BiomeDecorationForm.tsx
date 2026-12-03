"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { toast } from "react-toastify";
import styled from "styled-components";

import { createBiomeDecorationOnClient, updateBiomeDecorationOnClient } from "@/service/frontend/BiomeDecoration";
import InfoAccordion from "@/components/page-structure/Elements/InfoAccordion";
import InputField from "@/components/ui/form/InputField";
import Selectbox from "@/components/ui/form/Selectbox";
import Label from "@/components/ui/form/Label";
import SubmitButton from "@/components/ui/form/SubmitButton";
import FormGrid from "@/components/ui/form/styling/FormGrid";
import Column from "@/components/ui/form/styling/Column";
import SectionColumn from "@/components/ui/form/styling/SectionColumn";
import FormGroup from "@/components/ui/form/styling/FormGroup";
import FormRow from "@/components/ui/form/styling/FormRow";
import DynamicRowInput from "@/components/ui/form/DynamicRowInput";
import { FLAG_MAP } from "@/constants/languages";

interface Language {
  code: string;
  name: string;
}

interface Biome {
  id: number;
  identifier: string;
  biomestext: { biomeName: string }[];
}

interface BiomeDecorationFormProps {
  decoration?: {
    id: number;
    identifier: string;
    biomeId: number;
    price: number;
    pricetype: number;
    popularity: number;
    texts: { languageCode: string; name: string }[];
  };
  languages: Language[];
  biomes: Biome[];
}

export default function BiomeDecorationForm({ decoration, languages, biomes }: BiomeDecorationFormProps) {
  const t = useTranslations("decoration");
  const tCommon = useTranslations("common");
  const router = useRouter();

  const [identifier, setIdentifier] = useState(decoration?.identifier ?? "");
  const [biomeId, setBiomeId] = useState(decoration?.biomeId?.toString() ?? "");
  const [price, setPrice] = useState(decoration?.price?.toString() ?? "");
  const [pricetype, setPricetype] = useState(decoration?.pricetype?.toString() ?? "1");
  const [popularity, setPopularity] = useState(decoration?.popularity?.toString() ?? "");
  const [texts, setTexts] = useState<{ languageCode: string; name: string }[]>(() =>
    (decoration?.texts ?? []).map((tx) => ({ languageCode: tx.languageCode, name: tx.name ?? "" })),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currencyOptions = [
    { value: "1", label: tCommon("currencies.zoodollar") },
    { value: "2", label: tCommon("currencies.diamonds") },
  ];

  const biomeOptions = [
    { value: "", label: "-" },
    ...biomes.map((b) => ({ value: String(b.id), label: b.biomestext[0]?.biomeName ?? b.identifier })),
  ];

  const languageOptions = languages.map((l) => ({
    value: l.code,
    label: l.name,
    icon: FLAG_MAP[l.code] || "fi-un",
  }));
  const allLanguagesUsed = languageOptions.length > 0 && texts.length >= languageOptions.length;

  const onAddText = () => {
    const usedCodes = texts.map((tx) => tx.languageCode);
    const next = languageOptions.find((opt) => !usedCodes.includes(opt.value));
    if (next) {
      setTexts((prev) => [...prev, { languageCode: next.value, name: "" }]);
    }
  };
  const onRemoveText = (id: number | string) =>
    setTexts((prev) => prev.filter((tx) => tx.languageCode !== id));
  const onChangeText = (id: number | string, field: string, val: string) =>
    setTexts((prev) => prev.map((tx) => (tx.languageCode === id ? { ...tx, [field]: val } : tx)));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!identifier.trim()) {
      toast.warn(t("form.messages.requiredIdentifier"));
      return;
    }
    if (!biomeId) {
      toast.warn(t("form.messages.requiredBiome"));
      return;
    }

    setIsSubmitting(true);
    try {
      const data = {
        identifier,
        biomeId: parseInt(biomeId, 10),
        price: parseInt(price) || 0,
        pricetype: parseInt(pricetype) || 1,
        popularity: parseInt(popularity) || 0,
        texts,
      };
      if (decoration?.id) {
        await updateBiomeDecorationOnClient(decoration.id, data);
        toast.success(t("form.messages.editSuccess"));
      } else {
        await createBiomeDecorationOnClient(data);
        toast.success(t("form.messages.createSuccess"));
      }
      router.push("/zoo/decorations");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <FormGrid>
        <Column>
          <InfoAccordion title={t("form.basic_info")} icon="/images/icons/info.png" defaultOpen>
            <SectionColumn>
              <FormGroup>
                <Label htmlFor="identifier">{t("identifier")}</Label>
                <InputField
                  id="identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  disabled={!!decoration}
                />
              </FormGroup>
              <FormGroup>
                <Label htmlFor="biomeId">{t("form.biome")}</Label>
                <Selectbox
                  id="biomeId"
                  name="biomeId"
                  value={biomeId}
                  onChange={(e) => setBiomeId(e.target.value)}
                  options={biomeOptions}
                />
              </FormGroup>
              <FormRow>
                <FormGroup>
                  <Label htmlFor="price">{t("price")}</Label>
                  <InputField
                    id="price"
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </FormGroup>
                <FormGroup>
                  <Label htmlFor="pricetype">{t("form.currency")}</Label>
                  <Selectbox
                    id="pricetype"
                    name="pricetype"
                    value={pricetype}
                    onChange={(e) => setPricetype(e.target.value)}
                    options={currencyOptions}
                  />
                </FormGroup>
              </FormRow>
              <FormGroup>
                <Label htmlFor="popularity">{t("popularity")}</Label>
                <InputField
                  id="popularity"
                  type="number"
                  value={popularity}
                  onChange={(e) => setPopularity(e.target.value)}
                />
              </FormGroup>
            </SectionColumn>
          </InfoAccordion>
        </Column>
        <Column>
          <InfoAccordion title={t("form.translations")} icon="/images/icons/info.png" defaultOpen>
            <SectionColumn>
              <DynamicRowInput
                rows={texts.map((tx) => ({ id: tx.languageCode, languageCode: tx.languageCode, name: tx.name }))}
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
        </Column>
      </FormGrid>
      <ButtonRow>
        <SubmitButton
          label={isSubmitting ? tCommon("saving") : tCommon("save")}
          isSubmitting={isSubmitting}
        />
        <CancelButton type="button" onClick={() => router.push("/zoo/decorations")}>
          {tCommon("messages.cancel")}
        </CancelButton>
      </ButtonRow>
    </form>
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
