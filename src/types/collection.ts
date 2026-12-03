import { Animal } from "@/types/animal";
import { SpecialCoat } from "@/types/specialCoat";

export type Decoration = {
  id: number;
  identifier: string;
  name: string;
  category: { identifier: string };
};

/**
 * Requirement kinds as stored in collectionrequirement:
 * - ANIMAL:      animalId (+ specialCoatId for a color variant)
 * - STATUE:      animalId (the statue of that animal)
 * - DECORATION:  decorationId
 */
export type CollectionRequirementType = "ANIMAL" | "DECORATION" | "STATUE";

export type CollectionRequirement = {
  id: number;
  type: CollectionRequirementType;
  requiredLevel: number | null;
  itemName: string;
  sortOrder: number;
  animal: Animal | null;
  specialCoat: SpecialCoat | null;
  decoration: Decoration | null;
};

export type CollectionRequirementInput = {
  type: CollectionRequirementType;
  animalId: number | null;
  specialCoatId: number | null;
  decorationId: number | null;
  requiredLevel: number | null;
  sortOrder: number;
};

export type Collection = {
  id: number;
  identifier: string;
  stars: number;
  region: {
    id: number;
    identifier: string;
    name: string;
  };
  name: string;
  requirements: CollectionRequirement[];
  rewardAnimal: Animal | null;
  rewardSpecialCoat: SpecialCoat | null;
};

export type CollectionInput = {
  regionId: number;
  rewardAnimalId: number | null;
  rewardSpecialCoatId: number | null;
  stars: number;
  texts: { languageCode: string; name: string }[];
  requirements: CollectionRequirementInput[];
};

export type RawCollection = {
  id: number;
  identifier: string;
  stars: number;
  regionId: number;
  rewardAnimalId: number | null;
  rewardSpecialCoatId: number | null;
  texts: { languageCode: string; name: string }[];
  requirements: (CollectionRequirementInput & { id: number })[];
};
