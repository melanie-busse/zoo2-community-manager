import { Animal } from "@/types/animal";
import { PUZZLE_PIECES_TO_COMPLETE } from "@/constants/contest";
import { Contest, ContestDonation, ContestResultInput, MissingPiecesEntry } from "@/types/contest";
import { RankedUser } from "@/types/user";

export function getStatueName(animal: Animal, fallback: string) {
  return animal.animaltext?.[0]?.animalName || fallback;
}

/** Image of an animal's statue, or undefined if biome/identifier are missing. */
export function getStatueImagePath(animal: Animal | null | undefined): string | undefined {
  const biome = animal?.biome?.identifier;
  const identifier = animal?.identifier;
  return biome && identifier ? `/images/animals/${biome}/${identifier}/statue/image.jpg` : undefined;
}

export interface AnimalStats {
  rankedUser: RankedUser[];
  totalWeighted: number;
}

interface UserAccumulator {
  [id: number]: {
    name: string;
    rawSum: number;
  };
}

export function calculateAnimalStats(
  animalId: number,
  results?: ContestDonation[] | null,
): AnimalStats {
  if (!results) return { rankedUser: [], totalWeighted: 0 };

  const animalResults = results.filter((result) => result.animal.id === animalId);

  const memberMap = animalResults.reduce<UserAccumulator>((acc, contestResult) => {
    const mId = contestResult.user?.id || 0;

    if (!acc[mId]) {
      acc[mId] = {
        name: contestResult.user?.upjersname || contestResult.user?.name || `User #${mId}`,
        rawSum: 0,
      };
    }

    acc[mId].rawSum += (contestResult.level ?? 0) * (contestResult.count ?? 0);
    return acc;
  }, {});

  const sorted = Object.values(memberMap).sort((a, b) => b.rawSum - a.rawSum);

  let totalWeighted = 0;
  const rankedUsers: RankedUser[] = sorted.map((m, index) => {
    const multiplier = 10 * Math.max(1, 4 - index);
    const weighted = m.rawSum * multiplier;
    totalWeighted += weighted;

    return { ...m, multiplier, weighted };
  });

  return { rankedUser: rankedUsers, totalWeighted };
}

interface PuzzleMember {
  id: number;
  name: string | null;
  upjersname: string | null;
}

/**
 * Lists the members who still need puzzle pieces, fewest missing pieces first.
 * Members without an inventory entry have no pieces yet; entries without a member are ignored.
 */
export function calculateMissingPieces(
  members: PuzzleMember[],
  inventory: { userid: number; puzzlePieces: number | null }[],
  locale: string = "de",
): MissingPiecesEntry[] {
  const piecesByUser = new Map(inventory.map((item) => [item.userid, item.puzzlePieces]));

  return members
    .map((member) => {
      const missing = PUZZLE_PIECES_TO_COMPLETE - (piecesByUser.get(member.id) ?? 0);
      return {
        userId: member.id,
        name: member.upjersname || member.name || `User #${member.id}`,
        missing: Math.min(PUZZLE_PIECES_TO_COMPLETE, Math.max(0, missing)),
      };
    })
    .filter(({ missing }) => missing > 0)
    .sort(
      (a, b) =>
        a.missing - b.missing || a.name.localeCompare(b.name, locale, { numeric: true }),
    );
}

/**
 * Adds the pieces won in a contest to a member's inventory, up to the pieces needed.
 * `credited` is what this contest already added earlier. It is taken off first, so saving a
 * result again corrects the amount instead of adding it twice.
 */
export function calculatePieceCredit(existing: number | null, credited: number, earned: number) {
  const before = Math.max(0, (existing ?? 0) - credited);
  const puzzlePieces = Math.min(PUZZLE_PIECES_TO_COMPLETE, before + earned);

  return { puzzlePieces, credited: Math.max(0, puzzlePieces - before) };
}

/** Saved result of the statue or special coat the club chose, or null if there is none yet. */
export function getContestResult(contest: Contest): ContestResultInput | null {
  const { selectedType: type, selectedItemId: itemId } = contest;
  if (!type || itemId == null) return null;

  const link =
    type === "STATUE"
      ? contest.conteststatue?.find((statue) => statue.animalId === itemId)
      : contest.contestspecialcoat?.find((coat) => coat.specialCoatId === itemId);
  if (link?.resultPieces == null || link.place == null) return null;

  return { type, itemId, pieces: link.resultPieces, place: link.place };
}
