import { describe, expect, test } from "vitest";

import { createMemberAnonymizer } from "./memberUtils";

// Sorted by name, as returned by getMembers
const members = [
  { id: 9, name: "Alice", upjersname: "Alice99" },
  { id: 2, name: "Bob", upjersname: null },
  { id: 5, name: "Carla", upjersname: "Carla42" },
];

describe("createMemberAnonymizer", () => {
  const anonymize = createMemberAnonymizer(members, (number) => `Mitglied ${number}`);

  test("replaces both names and numbers members by ID instead of by name", () => {
    expect(members.map(anonymize)).toEqual([
      { id: 9, name: "Mitglied 3", upjersname: null },
      { id: 2, name: "Mitglied 1", upjersname: null },
      { id: 5, name: "Mitglied 2", upjersname: null },
    ]);
  });

  test("does not change the original data", () => {
    anonymize(members[0]);
    expect(members[0].name).toBe("Alice");
  });

  test("never returns the real name of an unknown member", () => {
    expect(anonymize({ id: 77, name: "Dora", upjersname: "Dora1" })).toEqual({
      id: 77,
      name: "Mitglied 0",
      upjersname: null,
    });
  });
});
