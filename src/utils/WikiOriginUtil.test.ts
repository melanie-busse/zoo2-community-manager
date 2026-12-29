import { describe, expect, test, vi } from "vitest";
import { extractIconsFromOverview } from "@/service/FandomService";
import { mapIconsToOrigins, mergeOriginIds } from "./WikiOriginUtil";

vi.mock("@/lib/prisma", () => ({ default: {} }));

// Original lines from https://zoo2animalpark.fandom.com/wiki/Animals (the last one is made up)
const overview = `
*Prize for [[Club contests]] or [[Events]]
[[File:Shop Icon.png|30x30px]] - Animal is sold in the Animal Shop or Club Shop.<br>
*<big>[[Akhal-Teke]] [[File:Academy Icon.png|30x30px]] [[File:SP.png|25x25px]]</big>
*<big>[[Alligator Snapping Turtle]] [[File:Premium Grayed out Icon.jpg|28x28px]] [[File:Calendar Icon.png|33x33px]] [[File:Ice Cream Icon.png|30x30px]] [[File:Collections Complete Stamp.png|frameless|25x25px]]</big>  [[File:Rescue Center Icon.jpg|30x30px]]
*<big>[[Ankole Watusi]] [[File:Penguin_Icon.png|32x32px]] [[File:SP.png|25x25px]] </big>
*<big>[[Amethyst  Starling]] [[File:Premium Animal Icon.png|30x30px]] [[File:Collections Complete Stamp.png|frameless|25x25px]]</big>
*<big>[[Unicorn]] [[File:Shop Icon.png|30x30px]] [[File:Rainbow Icon.png|30x30px]]</big>
`;
const originsOf = (name: string) => mapIconsToOrigins(extractIconsFromOverview(overview, name));

describe("origins from the wiki overview", () => {
  test("reads a single origin and ignores the special coat icon", () => {
    expect(originsOf("Akhal-Teke")).toEqual({ identifiers: ["academy"], unknownIcons: [] });
  });

  test("reads several origins, also after the closing tag", () => {
    expect(originsOf("Alligator Snapping Turtle")).toEqual({
      identifiers: ["former_premium", "calender", "ice-cream", "rescue-center"],
      unknownIcons: [],
    });
  });

  test("maps the penguin icon to the season pass", () => {
    expect(originsOf("Ankole Watusi").identifiers).toEqual(["seasonspass"]);
  });

  test("finds names despite different spaces and hyphens", () => {
    expect(originsOf("Amethyst Starling").identifiers).toEqual(["premium"]);
    expect(originsOf("Akhal Teke").identifiers).toEqual(["academy"]);
  });

  test("reports unknown icons and still returns the known origins", () => {
    expect(originsOf("Unicorn")).toEqual({
      identifiers: ["shop"],
      unknownIcons: ["Rainbow_Icon.png"],
    });
  });

  test("returns nothing for animals that are not listed", () => {
    expect(originsOf("Red Fox")).toEqual({ identifiers: [], unknownIcons: [] });
  });

  test("returns every origin only once and ignores the file extension", () => {
    expect(mapIconsToOrigins(["Shop_Icon.png", "shop icon.webp"]).identifiers).toEqual(["shop"]);
  });
});

describe("mergeOriginIds", () => {
  const existing = [
    { id: 9, identifier: "premium" },
    { id: 5, identifier: "contest" },
  ];

  test("replaces origins known to the wiki and keeps the others", () => {
    expect(mergeOriginIds([22, 13], existing)).toEqual([22, 13, 5]);
  });

  test("keeps everything if the wiki returned no origin", () => {
    expect(mergeOriginIds([], existing)).toEqual([9, 5]);
  });
});
