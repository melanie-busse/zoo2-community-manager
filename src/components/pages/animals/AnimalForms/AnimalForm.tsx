"use client";

import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import styled from "styled-components";

import { BreedingSection } from "@/components/ui/form/sections/BreedingSection";
import PriceSection from "@/components/ui/form/sections/PriceSection";
import BasicInfoSection from "@/components/ui/form/sections/BasicInfoSection";
import XpActionSection from "@/components/ui/form/sections/XpActionSection";
import EnclosureCapacitySection from "@/components/ui/form/sections/EnclosureCapacitySection";
import EnclosureTypeSection from "@/components/ui/form/sections/EnclosureTypeSection";
import OriginSection from "@/components/ui/form/sections/OriginSection";
import AnimalTranslationSection from "@/components/ui/form/sections/AnimalTranslationSection";
import SubmitButton from "@/components/ui/form/SubmitButton";

import { useAnimalStore } from "@/store/useAnimalStore";
import { Animal } from "@/types/animal";
import { Biome } from "@/types/biome";
import { mapAnimalToForm } from "@/utils/AnimalUtil";

import FooterSection from "@/components/ui/form/sections/FooterSection";
import FormGrid from "@/components/ui/form/styling/FormGrid";
import Column from "@/components/ui/form/styling/Column";

interface OriginOption {
  id: number;
  name: string;
  identifier?: string | null;
}

interface BiomeGameWithBiomes {
  id: number;
  identifier: string;
  texts: { name: string }[];
  biomes: { id: number }[];
}

interface AnimalFormProps {
  animal?: Animal;
  languages: Array<{ code: string; name: string }>;
  biomes: Biome[];
  biomeGames: BiomeGameWithBiomes[];
  originsData: OriginOption[];
}

export default function AnimalForm({ animal, languages, biomes, biomeGames, originsData }: AnimalFormProps) {
  const tAnimals = useTranslations("animal");
  const tCommon = useTranslations("common");

  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const editingAnimal = useAnimalStore((state) => state.editingAnimal);
  const setEditingAnimal = useAnimalStore((state) => state.setEditingAnimal);
  const saveAnimal = useAnimalStore((state) => state.saveAnimal);
  const clearEditingAnimal = useAnimalStore((state) => state.clearEditingAnimal);

  useEffect(() => {
    if (animal) {
      setEditingAnimal(animal);
    } else {
      clearEditingAnimal();
    }
  }, [animal, setEditingAnimal, clearEditingAnimal]);

  const [formData, setFormData] = useState<any>(() => mapAnimalToForm(animal, languages));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const nameDe = formData.animaltext?.find((t: any) => t.languageCode === "de")?.animalName;
    if (!nameDe) {
      toast.warn(tAnimals("form.requiredName"));
      return;
    }

    if (!formData.biomeId) {
      toast.warn(tAnimals("form.requiredBiome"));
      return;
    }

    setIsSubmitting(true);
    try {
      const savedId = await saveAnimal(formData);

      if (savedId && typeof savedId === "object" && (savedId as any).error === "MayorReadonly") {
        toast.info((savedId as any).message);
        setIsSubmitting(false);
        return;
      }

      if (savedId !== false) {
        clearEditingAnimal();
        toast.success(
          formData.id ? tAnimals("messages.editSuccess") : tAnimals("messages.createSuccess"),
        );
        router.push(`/animals/${savedId}`);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <FormGrid>
        <Column>
          <BasicInfoSection formData={formData} setFormData={setFormData} />
          <EnclosureTypeSection formData={formData} setFormData={setFormData} biomes={biomes} biomeGames={biomeGames} />
          <AnimalTranslationSection
            formData={formData}
            setFormData={setFormData}
            dbLanguages={languages}
          />
        </Column>

        <Column>
          <PriceSection formData={formData} setFormData={setFormData} />
          <BreedingSection formData={formData} setFormData={setFormData} />
          <XpActionSection formData={formData} setFormData={setFormData} />
          <EnclosureCapacitySection
            enclosureSizes={formData.enclosureSizes}
            setFormData={setFormData}
          />
        </Column>
      </FormGrid>

      <FooterSection>
        <OriginSection
          originsData={originsData}
          selectedOrigins={formData.origins || []}
          setFormData={setFormData}
        />

        <ButtonRow>
          <SubmitButton
            label={isSubmitting ? tCommon("saving") : tCommon("save")}
            isSubmitting={isSubmitting}
          />
          <CancelButton
            type="button"
            onClick={() => {
              clearEditingAnimal();
              router.push("/animals");
            }}
          >
            {tCommon("messages.cancel")}
          </CancelButton>
        </ButtonRow>
      </FooterSection>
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
