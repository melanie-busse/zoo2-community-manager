import { describe, test, expect } from "vitest";
import { calculateAnimalStats, calculateMissingPieces, calculatePieceCredit, getContestResult, getStatueImagePath } from "./ContestUtil";

const makeDonation = (
  animalId: number,
  userId: number,
  name: string,
  level: number,
  count: number,
) => ({
  animal: { id: animalId },
  user: { id: userId, upjersname: name, name },
  level,
  count,
});

describe("calculateAnimalStats", () => {
  test("gibt leeres Ergebnis zurück, wenn results undefined ist", () => {
    const result = calculateAnimalStats(1, undefined);
    expect(result.rankedUser).toHaveLength(0);
    expect(result.totalWeighted).toBe(0);
  });

  test("gibt leeres Ergebnis zurück, wenn keine Einträge für das Tier vorhanden sind", () => {
    const donations = [makeDonation(2, 1, "Luna", 5, 10)];
    const result = calculateAnimalStats(1, donations as any);
    expect(result.rankedUser).toHaveLength(0);
    expect(result.totalWeighted).toBe(0);
  });

  test("summiert Einträge desselben Users korrekt", () => {
    const donations = [
      makeDonation(1, 1, "Luna", 3, 2), // rawSum += 6
      makeDonation(1, 1, "Luna", 4, 5), // rawSum += 20 → rawSum = 26
    ];
    const result = calculateAnimalStats(1, donations as any);
    expect(result.rankedUser).toHaveLength(1);
    expect(result.rankedUser[0].rawSum).toBe(26);
  });

  test("sortiert User nach rawSum absteigend", () => {
    const donations = [
      makeDonation(1, 1, "Luna", 1, 5),   // rawSum = 5
      makeDonation(1, 2, "Milo", 2, 10),  // rawSum = 20
      makeDonation(1, 3, "Nico", 3, 3),   // rawSum = 9
    ];
    const result = calculateAnimalStats(1, donations as any);
    expect(result.rankedUser[0].name).toBe("Milo");
    expect(result.rankedUser[1].name).toBe("Nico");
    expect(result.rankedUser[2].name).toBe("Luna");
  });

  test("berechnet Multiplikator korrekt (Platz 1: ×40, 2: ×30, 3: ×20, 4+: ×10)", () => {
    const donations = [
      makeDonation(1, 1, "A", 10, 1), // rawSum=10, Platz 1 → ×40
      makeDonation(1, 2, "B", 5, 1),  // rawSum=5,  Platz 2 → ×30
      makeDonation(1, 3, "C", 3, 1),  // rawSum=3,  Platz 3 → ×20
      makeDonation(1, 4, "D", 1, 1),  // rawSum=1,  Platz 4 → ×10
    ];
    const result = calculateAnimalStats(1, donations as any);
    expect(result.rankedUser[0].multiplier).toBe(40);
    expect(result.rankedUser[1].multiplier).toBe(30);
    expect(result.rankedUser[2].multiplier).toBe(20);
    expect(result.rankedUser[3].multiplier).toBe(10);
  });

  test("berechnet gewichtete Punkte und Gesamtpunktzahl korrekt", () => {
    const donations = [
      makeDonation(1, 1, "A", 10, 1), // rawSum=10, ×40 = 400
      makeDonation(1, 2, "B", 5, 1),  // rawSum=5,  ×30 = 150
    ];
    const result = calculateAnimalStats(1, donations as any);
    expect(result.rankedUser[0].weighted).toBe(400);
    expect(result.rankedUser[1].weighted).toBe(150);
    expect(result.totalWeighted).toBe(550);
  });

  test("filtert Einträge anderer Tiere heraus", () => {
    const donations = [
      makeDonation(1, 1, "Luna", 5, 2),
      makeDonation(2, 2, "Milo", 5, 2), // anderes Tier
    ];
    const result = calculateAnimalStats(1, donations as any);
    expect(result.rankedUser).toHaveLength(1);
    expect(result.rankedUser[0].name).toBe("Luna");
  });

  test("nutzt upjersname wenn vorhanden, sonst name", () => {
    const donations = [
      { animal: { id: 1 }, user: { id: 1, upjersname: "UpjersName", name: "DiscordName" }, level: 1, count: 1 },
      { animal: { id: 1 }, user: { id: 2, upjersname: null, name: "NurDiscord" }, level: 1, count: 1 },
    ];
    const result = calculateAnimalStats(1, donations as any);
    const names = result.rankedUser.map((u) => u.name);
    expect(names).toContain("UpjersName");
    expect(names).toContain("NurDiscord");
  });
});

describe("getStatueImagePath", () => {
  test("baut den Pfad zum Statuen-Bild aus Biom und Tier", () => {
    const animal = { id: 418, identifier: "kodiak_bear", biome: { identifier: "mountain" } } as any;
    expect(getStatueImagePath(animal)).toBe("/images/animals/mountain/kodiak_bear/statue/image.jpg");
  });

  test("liefert undefined ohne Biom oder Identifier", () => {
    expect(getStatueImagePath({ id: 1, identifier: "lion", biome: null } as any)).toBeUndefined();
    expect(getStatueImagePath(null)).toBeUndefined();
  });
});

describe("calculateMissingPieces", () => {
  const member = (id: number, name: string | null, upjersname: string | null = null) => ({
    id,
    name,
    upjersname,
  });

  test("zeigt nur Mitglieder mit fehlenden Teilen, die wenigsten zuerst", () => {
    const members = [member(1, "Zoe"), member(2, "Anna"), member(3, "Bea"), member(4, "Carl")];
    const inventory = [
      { userid: 1, puzzlePieces: 75 },
      { userid: 2, puzzlePieces: 40 },
      { userid: 3, puzzlePieces: 75 },
      { userid: 4, puzzlePieces: 100 },
    ];

    expect(calculateMissingPieces(members, inventory)).toEqual([
      { userId: 3, name: "Bea", missing: 25 },
      { userId: 1, name: "Zoe", missing: 25 },
      { userId: 2, name: "Anna", missing: 60 },
    ]);
  });

  test("wertet null und fehlende Einträge als 0 Teile", () => {
    const result = calculateMissingPieces(
      [member(1, "Anna"), member(2, "Bea")],
      [{ userid: 1, puzzlePieces: null }],
    );
    expect(result.map((entry) => entry.missing)).toEqual([100, 100]);
  });

  test("begrenzt Werte unter 0 und über 100", () => {
    const result = calculateMissingPieces(
      [member(1, "Anna"), member(2, "Bea")],
      [
        { userid: 1, puzzlePieces: -20 },
        { userid: 2, puzzlePieces: 130 },
      ],
    );
    expect(result).toEqual([{ userId: 1, name: "Anna", missing: 100 }]);
  });

  test("ignoriert Einträge ohne Mitglied und nutzt einen Ersatznamen", () => {
    const result = calculateMissingPieces(
      [member(1, "Anna", "Anna99"), member(2, null)],
      [
        { userid: 1, puzzlePieces: 90 },
        { userid: 99, puzzlePieces: 5 },
      ],
    );
    expect(result.map((entry) => entry.name)).toEqual(["Anna99", "User #2"]);
  });
});

describe("calculatePieceCredit", () => {
  test.each([
    // existing, credited before, earned -> inventory, credited
    [60, 0, 20, 80, 20],
    [90, 0, 20, 100, 10],
    [null, 0, 20, 20, 20],
    [100, 0, 20, 100, 0],
    // saved again: unchanged, corrected upwards, corrected downwards
    [80, 20, 20, 80, 20],
    [80, 20, 25, 85, 25],
    [100, 10, 5, 95, 5],
    // member lowered the inventory in between
    [5, 20, 20, 20, 20],
  ])("%s Teile (davon %s gebucht) + %s = %s", (existing, credited, earned, pieces, booked) => {
    expect(calculatePieceCredit(existing, credited, earned)).toEqual({
      puzzlePieces: pieces,
      credited: booked,
    });
  });
});

describe("getContestResult", () => {
  const contest = {
    selectedType: "STATUE",
    selectedItemId: 7,
    // Same ID on purpose: the type decides which one is meant
    conteststatue: [{ animalId: 7, resultPieces: 0, place: 4 }],
    contestspecialcoat: [{ specialCoatId: 7, resultPieces: 20, place: 1 }],
  } as any;

  test("liefert das Ergebnis des ausgewählten Tiers, auch bei 0 Teilen", () => {
    expect(getContestResult(contest)).toEqual({ type: "STATUE", itemId: 7, pieces: 0, place: 4 });
    expect(getContestResult({ ...contest, selectedType: "SPECIAL_COAT" })).toMatchObject({
      pieces: 20,
      place: 1,
    });
  });

  test("liefert null ohne Auswahl oder ohne Ergebnis", () => {
    expect(getContestResult({ ...contest, selectedType: null, selectedItemId: null })).toBeNull();
    expect(
      getContestResult({
        ...contest,
        conteststatue: [{ animalId: 7, resultPieces: null, place: null }],
      }),
    ).toBeNull();
  });
});
