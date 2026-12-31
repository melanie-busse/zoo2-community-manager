import { Animal } from "@/types/animal";
import { User } from "@/types/user";
import { SpecialCoat } from "@/types/specialCoat";

export interface Contest {
  id: number;
  startDate: Date | string;
  endDate: Date | string;
  active: boolean;
  /** The statue or special coat the club chose */
  selectedType?: ContestItemType | null;
  selectedItemId?: number | null;

  contestdonation?: ContestDonation[];
  conteststatue?: ContestStatue[];
  contestspecialcoat?: ContestSpecialCoat[];
}

export interface ContestDonation {
  id: number;
  contest?: Contest;
  animal: Animal;
  level?: number;
  count?: number;
  timestamp?: Date | string | null;
  user?: User;
}

export interface ContestStatue {
  id: number;
  contest: Contest;
  animalId?: number;
  animal: Animal;
  resultPieces?: number | null;
  place?: number | null;
}

export interface ContestSpecialCoat {
  id: number;
  contestId: number;
  specialCoatId: number;
  specialcoat?: SpecialCoat;
  resultPieces?: number | null;
  place?: number | null;
}

export interface MissingPiecesEntry {
  userId: number;
  name: string;
  missing: number;
}

/** Members who still need puzzle pieces, per statue animal and per special coat */
export interface ContestMissingPieces {
  statues: Record<number, MissingPiecesEntry[]>;
  specialCoats: Record<number, MissingPiecesEntry[]>;
}

export type ContestItemType = "STATUE" | "SPECIAL_COAT";

export interface ContestSelection {
  type: ContestItemType;
  /** animalId for STATUE, specialCoatId for SPECIAL_COAT */
  itemId: number;
}

export interface ContestResultInput extends ContestSelection {
  pieces: number;
  place: number;
}
