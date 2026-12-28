"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { toast } from "react-toastify";
import styled from "styled-components";

import { mapRegionToForm } from "@/utils/RegionUtil";
import { createRegionOnClient, updateRegionOnClient } from "@/service/frontend/Region";

import RegionBasicSection from "./form/RegionBasicSection";
import RegionTranslationSection from "./form/RegionTranslationSection";
import RegionBreedingCenterSection from "./form/RegionBreedingCenterSection";
import RegionAdmissionsBoothSection from "./form/RegionAdmissionsBoothSection";
import RegionBuildingsSection from "./form/RegionBuildingsSection";
import SubmitButton from "@/components/ui/form/SubmitButton";
import FormGrid from "@/components/ui/form/styling/FormGrid";
import Column from "@/components/ui/form/styling/Column";
import InfoAccordion from "@/components/page-structure/Elements/InfoAccordion";
import OriginTransfer from "@/components/ui/OriginTransfer/OriginTransfer";

interface Terrain {
  id: number;
  identifier: string;
  terrainTexts: { name: string }[];
}

interface Shop {
  id: number;
  name: string;
  identifier: string;
  regionId: number | null;
  region?: { identifier: string } | null;
  texts?: { name: string }[];
}

interface RegionFormProps {
  region?: any;
  languages: Array<{ code: string; name: string }>;
  terrains: Terrain[];
  allShops: Shop[];
}

export default function RegionForm({ region, languages, terrains, allShops }: RegionFormProps) {
  const tRegion = useTranslations("region");
  const tShop = useTranslations("shop");
  const tCommon = useTranslations("common");
  const router = useRouter();

  const [formData, setFormData] = useState<any>(() => mapRegionToForm(region ?? null, languages));
  const [shopIds, setShopIds] = useState<number[]>(
    () => (region?.shops ?? []).map((s: Shop) => s.id),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const shopItems = allShops
    .map((s) => ({
      id: s.id,
      name: s.texts?.[0]?.name ?? s.name,
      imagePath: s.region?.identifier
        ? `/images/regions/${s.region.identifier.toLowerCase()}/shops/${s.identifier}/image.jpg`
        : undefined,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!formData.identifier.trim()) {
      toast.warn(tRegion("form.messages.requiredIdentifier"));
      return;
    }

    setIsSubmitting(true);
    try {
      let result: any;
      const payload = { ...formData, shopIds };
      if (formData.id) {
        result = await updateRegionOnClient(formData.id, payload);
      } else {
        result = await createRegionOnClient(payload);
      }

      toast.success(
        formData.id ? tRegion("form.messages.editSuccess") : tRegion("form.messages.createSuccess"),
      );
      router.push(`/zoo/regions/${result.id}`);
    } catch (e: any) {
      if (e.data?.error === "MayorReadonly") {
        toast.info(e.data.message);
        return;
      }
      toast.error(e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <FormGrid>
        <Column>
          <RegionBasicSection formData={formData} setFormData={setFormData} terrains={terrains} />
          <RegionBuildingsSection formData={formData} setFormData={setFormData} />
        </Column>
        <Column>
          <RegionTranslationSection
            formData={formData}
            setFormData={setFormData}
            dbLanguages={languages}
          />
          <RegionBreedingCenterSection
            formData={formData}
            setFormData={setFormData}
            defaultOpen={!formData.id}
          />
          <RegionAdmissionsBoothSection
            formData={formData}
            setFormData={setFormData}
            defaultOpen={!formData.id}
          />
        </Column>
        <Column $fullWidth>
          <InfoAccordion title={tShop("overview_title")} icon="/images/icons/buildings.png" defaultOpen>
            <OriginTransfer
              allOrigins={shopItems}
              selectedIds={shopIds}
              onChange={setShopIds}
            />
          </InfoAccordion>
        </Column>
      </FormGrid>
      <ButtonRow>
        <SubmitButton
          label={isSubmitting ? tCommon("saving") : tCommon("save")}
          isSubmitting={isSubmitting}
        />
        <CancelButton type="button" onClick={() => router.push("/zoo/regions")}>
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
