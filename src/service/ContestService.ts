import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { ContestItemType, ContestResultInput, ContestSelection } from "@/types/contest";
import { calculatePieceCredit } from "@/utils/ContestUtil";
import { CLUB_MEMBER_FILTER } from "@/utils/roleUtils";

/** The chosen animal can no longer be changed once its result has been saved. */
export class ContestSelectionLockedError extends Error {}

export async function getContestSpecialCoats(locale: string = "de") {
  return prisma.specialCoat.findMany({
    where: { isContestSpecialCoat: true },
    include: {
      specialcoatstext: {
        where: { languageCode: locale },
      },
      animal: {
        include: {
          animaltext: {
            where: { languageCode: locale },
          },
          biome: {
            include: {
              biomestext: {
                where: { languageCode: locale },
              },
            },
          },
        },
      },
    },
    orderBy: { id: "asc" },
  });
}

export async function getAllContests(locale: string = "de") {
  const contests = await prisma.contest.findMany({
    include: {
      conteststatue: {
        include: {
          animal: {
            include: {
              biome: true,
              animaltext: {
                where: { languageCode: locale },
              },
            },
          },
        },
      },
      contestspecialcoat: {
        include: {
          specialcoat: {
            include: {
              specialcoatstext: {
                where: { languageCode: locale },
              },
              animal: {
                include: {
                  animaltext: {
                    where: { languageCode: locale },
                  },
                  biome: true,
                },
              },
            },
          },
        },
      },
    },
  });

  const now = new Date();
  return contests.sort((a, b) => {
    // 1. Prüfen, ob der Wettbewerb aktuell läuft
    const aAktiv = now >= new Date(a.startDate) && now <= new Date(a.endDate);
    const bAktiv = now >= new Date(b.startDate) && now <= new Date(b.endDate);

    // 2. Aktive Wettbewerbe immer nach oben
    if (aAktiv && !bAktiv) return -1;
    if (!aAktiv && bAktiv) return 1;

    // 3. Innerhalb der Gruppen (beide aktiv oder beide inaktiv) nach Startdatum sortieren (neueste zuerst)
    return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
  });
}

export async function createContest(data: any) {
  const requestedIds = data.statuenIds.map(Number);

  const foundAnimals = await prisma.animal.findMany({
    where: { id: { in: requestedIds } },
    select: { id: true },
  });

  const foundIds = foundAnimals.map((a) => a.id);
  const missingIds = requestedIds.filter((id: number) => !foundIds.includes(id));

  console.log("Gesendete IDs:", requestedIds);
  console.log("In Prod-DB gefunden:", foundIds);
  console.log("In Prod-DB FEHLEND:", missingIds);

  return prisma.contest.create({
    data: {
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      active: data.active ? 1 : 0,

      conteststatue: {
        create: data.statuenIds.map((id: number) => {
          console.log("Statuen/Animal ID:", id);
          return {
            animalId: id,
          };
        }),
      },

      contestspecialcoat: {
        create: (data.specialCoatIds ?? []).map((id: number) => {
          console.log("Specialcoat:", id);
          return {
            specialCoatId: id,
          };
        }),
      },
    },
  });
}

interface SelectionState {
  selectedType: ContestItemType | null;
  selectedItemId: number | null;
  conteststatue: { animalId: number; resultPieces: number | null }[];
  contestspecialcoat: { specialCoatId: number; resultPieces: number | null }[];
}

function hasSelectedResult(contest: SelectionState) {
  const { selectedType, selectedItemId } = contest;
  if (!selectedType) return false;

  const selected =
    selectedType === "STATUE"
      ? contest.conteststatue.find((link) => link.animalId === selectedItemId)
      : contest.contestspecialcoat.find((link) => link.specialCoatId === selectedItemId);
  return selected?.resultPieces != null;
}

export async function updateContest(id: number, data: any) {
  const animalIds: number[] = data.statuenIds.map(Number);
  const specialCoatIds: number[] = (data.specialCoatIds ?? []).map(Number);

  return prisma.$transaction(async (tx) => {
    // Links that stay selected are kept, because they hold the saved contest result
    const [contest, statues, specialCoats] = await Promise.all([
      tx.contest.findUnique({ where: { id }, select: { selectedType: true, selectedItemId: true } }),
      tx.contestStatue.findMany({ where: { contestId: id } }),
      tx.contestSpecialCoat.findMany({ where: { contestId: id } }),
    ]);

    const itemId = contest?.selectedItemId ?? 0;
    const isSelectedRemoved =
      contest?.selectedType === "STATUE"
        ? !animalIds.includes(itemId)
        : contest?.selectedType === "SPECIAL_COAT" && !specialCoatIds.includes(itemId);
    if (
      contest &&
      isSelectedRemoved &&
      hasSelectedResult({ ...contest, conteststatue: statues, contestspecialcoat: specialCoats })
    ) {
      throw new ContestSelectionLockedError();
    }

    const linkedAnimalIds = statues.map((link) => link.animalId);
    const linkedCoatIds = specialCoats.map((link) => link.specialCoatId);

    // The selection is only valid as long as its statue or special coat is part of the contest
    await tx.contest.updateMany({
      where: {
        id,
        OR: [
          { selectedType: "STATUE", selectedItemId: { notIn: animalIds } },
          { selectedType: "SPECIAL_COAT", selectedItemId: { notIn: specialCoatIds } },
        ],
      },
      data: { selectedType: null, selectedItemId: null },
    });

    return tx.contest.update({
      where: { id: id },
      data: {
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        active: data.active ? 1 : 0,

        conteststatue: {
          deleteMany: { animalId: { notIn: animalIds } },
          create: animalIds
            .filter((animalId) => !linkedAnimalIds.includes(animalId))
            .map((animalId) => ({ animalId })),
        },

        contestspecialcoat: {
          deleteMany: { specialCoatId: { notIn: specialCoatIds } },
          create: specialCoatIds
            .filter((specialCoatId) => !linkedCoatIds.includes(specialCoatId))
            .map((specialCoatId) => ({ specialCoatId })),
        },
      },
    });
  });
}

export async function deleteContest(id: number) {
  return prisma.contest.delete({
    where: { id },
  });
}

export async function getAllStatues(locale: string = "de") {
  return prisma.animal.findMany({
    where: { isContestAnimal: true },
    include: {
      animaltext: {
        where: { languageCode: locale },
      },
      biome: {
        include: {
          biomestext: {
            where: { languageCode: locale },
          },
        },
      },
    },
    orderBy: { id: "asc" },
  });
}

export async function getContestById(id: string, locale: string = "de") {
  try {
    const contest = await prisma.contest.findUnique({
      where: {
        id: parseInt(id),
      },
      include: {
        conteststatue: {
          include: {
            animal: {
              include: {
                animaltext: {
                  where: { languageCode: locale },
                },
                biome: {
                  include: {
                    biomestext: {
                      where: { languageCode: locale },
                    },
                  },
                },
              },
            },
          },
        },
        contestspecialcoat: {
          include: {
            specialcoat: {
              include: {
                specialcoatstext: {
                  where: { languageCode: locale },
                },
                animal: {
                  include: {
                    animaltext: {
                      where: { languageCode: locale },
                    },
                    biome: {
                      include: {
                        biomestext: {
                          where: { languageCode: locale },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!contest) {
      console.warn(`Wettbewerb mit ID ${id} nicht gefunden.`);
      return null;
    }

    return contest;
  } catch (error) {
    console.error(`Fehler in getContestById für ID ${id}:`, error);
    throw error;
  }
}

export async function getResultsByContestId(id: string) {
  return prisma.contestDonation.findMany({
    where: { contestId: parseInt(id) },
    include: {
      animal: true,
      user: {
        select: {
          upjersname: true,
          name: true,
          id: true,
        },
      },
    },
  });
}

export async function getMembers() {
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      upjersname: true,
    },
    orderBy: [{ upjersname: "asc" }, { name: "asc" }],
  });
}

export async function getEntriesByContestAndUser(contestId: number, userId: number) {
  return prisma.contestDonation.findMany({
    where: { contestId, userId },
    select: {
      id: true,
      animalId: true,
      level: true,
      count: true,
    },
  });
}

/** Replaces all entries of a member, because the form always sends the complete list. */
export async function replaceContestEntries(
  contestId: number,
  userId: number,
  entries: Array<{ animalId: number; level: number; count: number }>,
) {
  return prisma.$transaction(async (tx) => {
    await tx.contestDonation.deleteMany({ where: { contestId, userId } });
    return tx.contestDonation.createMany({
      data: entries.map((e) => ({
        contestId,
        userId,
        animalId: e.animalId,
        level: e.level,
        count: e.count,
      })),
    });
  });
}

/**
 * Saves the result of a statue or special coat contest and adds the pieces to the inventory of
 * every club member, whether they contributed or not. Saving again corrects the amount for the
 * members of the first save (see calculatePieceCredit), so later members don't receive any.
 * Returns the number of members, or null if the item is not the one the club has chosen.
 */
export async function saveContestResult(contestId: number, input: ContestResultInput) {
  const { type, itemId, pieces, place } = input;
  const isStatue = type === "STATUE";

  return prisma.$transaction(
    async (tx) => {
      // The updates come first: they lock the rows, so a second save waits for this one
      const chosen = await tx.contest.updateMany({
        where: { id: contestId, selectedType: type, selectedItemId: itemId },
        data: { selectedType: type },
      });
      if (chosen.count === 0) return null;

      const result = { resultPieces: pieces, place };
      const { count } = isStatue
        ? await tx.contestStatue.updateMany({ where: { contestId, animalId: itemId }, data: result })
        : await tx.contestSpecialCoat.updateMany({
            where: { contestId, specialCoatId: itemId },
            data: result,
          });
      if (count === 0) return null;

      const bookings = await tx.contestPieceBooking.findMany({
        where: { contestId, type, itemId },
      });
      const userIds =
        bookings.length > 0
          ? bookings.map(({ userId }) => userId)
          : (
              await tx.user.findMany({ where: CLUB_MEMBER_FILTER, select: { id: true } })
            ).map(({ id }) => id);

      const inventory = isStatue
        ? await tx.zooInventoryStatue.findMany({
            where: { animalId: itemId, userid: { in: userIds } },
          })
        : await tx.zooInventoryContestSpecialCoat.findMany({
            where: { specialCoatId: itemId, userid: { in: userIds } },
          });

      for (const userId of userIds) {
        const { puzzlePieces, credited } = calculatePieceCredit(
          inventory.find((item) => item.userid === userId)?.puzzlePieces ?? null,
          bookings.find((booking) => booking.userId === userId)?.pieces ?? 0,
          pieces,
        );

        if (isStatue) {
          await tx.zooInventoryStatue.upsert({
            where: { userid_animalId: { userid: userId, animalId: itemId } },
            update: { puzzlePieces },
            create: { userid: userId, animalId: itemId, puzzlePieces },
          });
        } else {
          await tx.zooInventoryContestSpecialCoat.upsert({
            where: { userid_specialCoatId: { userid: userId, specialCoatId: itemId } },
            update: { puzzlePieces },
            create: { userid: userId, specialCoatId: itemId, puzzlePieces },
          });
        }

        await tx.contestPieceBooking.upsert({
          where: { contestId_type_itemId_userId: { contestId, type, itemId, userId } },
          update: { pieces: credited },
          create: { contestId, type, itemId, userId, pieces: credited },
        });
      }

      return userIds.length;
    },
    // Read committed: a save that had to wait sees the bookings of the one before it
    { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted, timeout: 15000 },
  );
}

/**
 * Saves which statue or special coat the club chose, or clears the choice with null.
 * Returns false if the contest does not exist or the item is not part of it, and throws a
 * ContestSelectionLockedError if the current choice already has a result.
 */
export async function setContestSelection(contestId: number, selection: ContestSelection | null) {
  const contest = await prisma.contest.findUnique({
    where: { id: contestId },
    include: { conteststatue: true, contestspecialcoat: true },
  });
  if (!contest) return false;

  const isPartOfContest =
    !selection ||
    (selection.type === "STATUE"
      ? contest.conteststatue.some((link) => link.animalId === selection.itemId)
      : contest.contestspecialcoat.some((link) => link.specialCoatId === selection.itemId));
  if (!isPartOfContest) return false;

  if (hasSelectedResult(contest)) throw new ContestSelectionLockedError();

  await prisma.contest.update({
    where: { id: contestId },
    data: {
      selectedType: selection?.type ?? null,
      selectedItemId: selection?.itemId ?? null,
    },
  });
  return true;
}

/** Entries are closed as soon as the club has chosen a statue or special coat. */
export async function areContestEntriesClosed(contestId: number) {
  const contest = await prisma.contest.findUnique({
    where: { id: contestId },
    select: { selectedType: true },
  });
  return contest?.selectedType != null;
}
