"use client";

import React, { useState } from "react";
import styled from "styled-components";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { toast } from "react-toastify";

import InfoAccordion from "@/components/page-structure/Elements/InfoAccordion";
import SubmitButton from "@/components/ui/form/SubmitButton";
import DynamicRowInput from "@/components/ui/form/DynamicRowInput";
import SearchableSelect from "@/components/ui/form/SearchableSelect";
import { createCollectionOnClient, updateCollectionOnClient } from "@/service/frontend/Collection";
import { SUPPORTED_LANGUAGES, FLAG_MAP } from "@/constants/languages";
import type { CollectionRequirementInput, RawCollection } from "@/types/collection";

interface CollectionFormProps {
  collection?: RawCollection;
  allAnimals: { id: number; identifier: string; name: string; image?: string }[];
  allDecorations: { value: string; label: string; image?: string }[];
  allRegions: { id: number; identifier: string; name: string }[];
  allVariants: { value: string; label: string; image?: string; animalId?: number }[];
}

interface TextRow {
  languageCode: string;
  name: string;
}

/** What a requirement row refers to. COAT is stored as type ANIMAL + specialCoatId. */
type RequirementKind = "ANIMAL" | "COAT" | "STATUE" | "DECORATION";

interface RequirementRow {
  id: number;
  kind: RequirementKind;
  itemId: string;
  requiredLevel: string;
  /** COAT only: stored animal, used if the coat is missing in the variant list. */
  coatAnimalId?: number | null;
}

const toId = (value: number | null | undefined) => (value != null ? String(value) : "");

export function toRequirementRow(
  r: CollectionRequirementInput,
  index: number,
): RequirementRow {
  const requiredLevel = toId(r.requiredLevel);
  if (r.type === "DECORATION") {
    return { id: index, kind: "DECORATION", itemId: toId(r.decorationId), requiredLevel };
  }
  if (r.type === "STATUE") {
    return { id: index, kind: "STATUE", itemId: toId(r.animalId), requiredLevel };
  }
  if (r.specialCoatId != null) {
    return {
      id: index,
      kind: "COAT",
      itemId: toId(r.specialCoatId),
      requiredLevel,
      coatAnimalId: r.animalId,
    };
  }
  return { id: index, kind: "ANIMAL", itemId: toId(r.animalId), requiredLevel };
}

export function toRequirementInput(
  row: RequirementRow,
  sortOrder: number,
  variantAnimalIds: Map<string, number | undefined>,
): CollectionRequirementInput {
  const id = row.itemId !== "" ? parseInt(row.itemId) : null;
  const requiredLevel = row.requiredLevel !== "" ? parseInt(row.requiredLevel) : null;
  const base = { animalId: null, specialCoatId: null, decorationId: null, requiredLevel, sortOrder };

  switch (row.kind) {
    case "COAT":
      return {
        ...base,
        type: "ANIMAL",
        specialCoatId: id,
        // The variant list only holds coats with a color text in the current locale
        animalId:
          row.itemId !== "" ? (variantAnimalIds.get(row.itemId) ?? row.coatAnimalId ?? null) : null,
      };
    case "STATUE":
      return { ...base, type: "STATUE", animalId: id };
    case "DECORATION":
      return { ...base, type: "DECORATION", decorationId: id };
    default:
      return { ...base, type: "ANIMAL", animalId: id };
  }
}

export default function CollectionForm({
  collection,
  allAnimals,
  allDecorations,
  allRegions,
  allVariants,
}: CollectionFormProps) {
  const t = useTranslations("collections");
  const tCommon = useTranslations("common");
  const router = useRouter();

  const [regionId, setRegionId] = useState<string>(
    collection?.regionId != null ? String(collection.regionId) : "",
  );
  const [rewardAnimalId, setRewardAnimalId] = useState<string>(
    collection?.rewardAnimalId != null ? String(collection.rewardAnimalId) : "",
  );
  const [rewardSpecialCoatId, setRewardSpecialCoatId] = useState<string>(
    collection?.rewardSpecialCoatId != null ? String(collection.rewardSpecialCoatId) : "",
  );
  const [stars, setStars] = useState<string>(
    collection?.stars != null ? String(collection.stars) : "1",
  );

  const [texts, setTexts] = useState<TextRow[]>(
    collection?.texts.map((t) => ({ languageCode: t.languageCode, name: t.name })) ?? [],
  );

  const [requirements, setRequirements] = useState<RequirementRow[]>(
    collection?.requirements.map(toRequirementRow) ?? [],
  );

  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- Translations DynamicRowInput ---
  const languageOptions = SUPPORTED_LANGUAGES.map((l) => ({
    value: l.code,
    label: l.name,
    icon: FLAG_MAP[l.code] || "fi-un",
  }));
  const usedCodes = texts.map((t) => t.languageCode);
  const allLanguagesUsed = texts.length >= SUPPORTED_LANGUAGES.length;

  const onAddText = () => {
    const next = languageOptions.find((opt) => !usedCodes.includes(opt.value));
    if (next) setTexts((prev) => [...prev, { languageCode: next.value, name: "" }]);
  };
  const onRemoveText = (id: number | string) =>
    setTexts((prev) => prev.filter((t) => t.languageCode !== id));
  const onChangeText = (id: number | string, key: string, value: string) =>
    setTexts((prev) => prev.map((t) => (t.languageCode === id ? { ...t, [key]: value } : t)));

  // --- Requirements ---
  const animalOptions = allAnimals.map((a) => ({
    value: String(a.id),
    label: a.name || a.identifier,
  }));
  const variantOptions = allVariants.map((v) => ({ value: v.value, label: v.label }));
  const decorationOptions = allDecorations.map((d) => ({ value: d.value, label: d.label }));
  const variantAnimalIds = new Map(allVariants.map((v) => [v.value, v.animalId]));

  const itemOptionsByKind: Record<RequirementKind, { value: string; label: string }[]> = {
    ANIMAL: animalOptions,
    STATUE: animalOptions,
    COAT: variantOptions,
    DECORATION: decorationOptions,
  };

  const onAddRequirement = () => {
    setRequirements((prev) => [
      ...prev,
      { id: Date.now(), kind: "ANIMAL", itemId: "", requiredLevel: "" },
    ]);
  };
  const onRemoveRequirement = (rowId: number | string) =>
    setRequirements((prev) => prev.filter((r) => r.id !== rowId));
  const onChangeRequirement = (rowId: number | string, key: string, value: string) =>
    setRequirements((prev) =>
      prev.map((r) => {
        if (r.id !== rowId) return r;
        // Beim Wechsel der Art das itemId zurücksetzen
        if (key === "kind")
          return { ...r, kind: value as RequirementKind, itemId: "", coatAnimalId: null };
        // Das gespeicherte Tier gehört nur zur bisherigen Farbvariante
        if (key === "itemId") return { ...r, itemId: value, coatAnimalId: null };
        return { ...r, [key]: value };
      }),
    );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!regionId) {
      toast.warn(t("form.messages.requiredRegion"));
      return;
    }
    const hasName = texts.some((tx) => tx.name.trim());
    if (!hasName) {
      toast.warn(t("form.messages.requiredName"));
      return;
    }

    const payload = {
      regionId: parseInt(regionId),
      rewardAnimalId: rewardAnimalId !== "" ? parseInt(rewardAnimalId) : null,
      rewardSpecialCoatId: rewardSpecialCoatId !== "" ? parseInt(rewardSpecialCoatId) : null,
      stars: parseInt(stars) || 1,
      texts: texts.filter((tx) => tx.name.trim()),
      requirements: requirements.map((r, i) => toRequirementInput(r, i, variantAnimalIds)),
    };

    setIsSubmitting(true);
    try {
      if (collection) {
        await updateCollectionOnClient(collection.id, payload);
        toast.success(t("form.messages.editSuccess"));
      } else {
        await createCollectionOnClient(payload);
        toast.success(t("form.messages.createSuccess"));
      }
      router.push("/animals/collections");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ width: "100%" }}>
      <CardsColumn>
        {/* Kopfdaten */}
        <InfoAccordion title={t("form.region")} icon="/images/icons/buildings.png" defaultOpen>
          <Fields>
            <FieldGroup>
              <Label>{t("form.region")}</Label>
              <Select value={regionId} onChange={(e) => setRegionId(e.target.value)}>
                <option value="">—</option>
                {allRegions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name || r.identifier}
                  </option>
                ))}
              </Select>
            </FieldGroup>

            <FieldGroup>
              <Label>{t("form.reward_animal")}</Label>
              <SearchableSelect
                value={rewardAnimalId}
                onChange={setRewardAnimalId}
                options={allAnimals.map((a) => ({
                  value: String(a.id),
                  label: a.name || a.identifier,
                  image: a.image,
                }))}
                searchPlaceholder="Tier suchen…"
              />
            </FieldGroup>

            <FieldGroup>
              <Label>{t("form.reward_variant")}</Label>
              <SearchableSelect
                value={rewardSpecialCoatId}
                onChange={setRewardSpecialCoatId}
                options={allVariants}
                searchPlaceholder="Variante suchen…"
              />
            </FieldGroup>

            <FieldGroup>
              <Label>{t("form.stars")}</Label>
              <Select value={stars} onChange={(e) => setStars(e.target.value)}>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
              </Select>
            </FieldGroup>
          </Fields>
        </InfoAccordion>

        {/* Übersetzungen */}
        <InfoAccordion title={t("form.translations")} icon="/images/icons/info.png" defaultOpen>
          <DynamicRowInput
            rows={texts.map((tx) => ({ id: tx.languageCode, ...tx }))}
            columns={[
              {
                key: "languageCode",
                label: t("form.type"),
                type: "select",
                $flex: 0.5,
                options: languageOptions,
              },
              {
                key: "name",
                label: t("form.create_title"),
                type: "text",
                $flex: 1,
                placeholder: "Name",
              },
            ]}
            onAdd={onAddText}
            onRemove={onRemoveText}
            onChange={onChangeText}
            disabledAdd={allLanguagesUsed}
          />
        </InfoAccordion>

        {/* Anforderungen */}
        <InfoAccordion
          title={t("form.requirements")}
          icon="/images/icons/buildings.png"
          defaultOpen
        >
          <DynamicRowInput
            rows={requirements}
            columns={[
              {
                key: "kind",
                label: t("form.type"),
                type: "select",
                $flex: 0.6,
                allowDuplicates: true,
                options: [
                  { value: "ANIMAL", label: t("form.animal") },
                  { value: "COAT", label: t("form.variant") },
                  { value: "STATUE", label: t("form.statue") },
                  { value: "DECORATION", label: t("form.decoration") },
                ],
              },
              {
                key: "itemId",
                label: t("form.item"),
                type: "select",
                $flex: 1.5,
                allowDuplicates: true,
                getOptions: (row) => [
                  { value: "", label: "—" },
                  ...itemOptionsByKind[row.kind as RequirementKind],
                ],
              },
              {
                key: "requiredLevel",
                label: t("form.level"),
                type: "number",
                $flex: 0.5,
                placeholder: t("form.level"),
              },
            ]}
            onAdd={onAddRequirement}
            onRemove={onRemoveRequirement}
            onChange={onChangeRequirement}
          />
        </InfoAccordion>
      </CardsColumn>

      <ButtonRow>
        <SubmitButton
          label={isSubmitting ? tCommon("saving") : tCommon("save")}
          isSubmitting={isSubmitting}
        />
        <CancelButton type="button" onClick={() => router.push("/animals/collections")}>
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

const CardsColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 0 30px 20px;
  width: 100%;
`;

const Fields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Label = styled.label`
  font-size: 0.8rem;
  font-weight: 600;
  color: #555;
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;


const Select = styled.select`
  padding: 7px 10px;
  border: 1px solid #d0dcc0;
  border-radius: 6px;
  font-size: 0.9rem;
  background: white;
  outline: none;
  &:focus {
    border-color: #7aad33;
  }
`;
