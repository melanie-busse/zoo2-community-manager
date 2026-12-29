import { describe, expect, test } from "vitest";
import { createTranslator } from "next-intl";
import { translateNpcSource } from "./NpcUtil";
import da from "../../messages/da/npc.json";
import de from "../../messages/de/npc.json";
import en from "../../messages/en/npc.json";
import es from "../../messages/es/npc.json";
import fr from "../../messages/fr/npc.json";
import nl from "../../messages/nl/npc.json";

const translate = (locale: string, messages: typeof de, source: string) => {
  const t = createTranslator({ locale, messages: { npc: messages }, namespace: "npc" });
  return translateNpcSource(source, t as unknown as (key: string) => string);
};

describe("translateNpcSource", () => {
  test.each([
    ["quest", "Quest"],
    ["recruitment", "Rekrutierung"],
    ["Recruitment", "Rekrutierung"],
    ["Diamond purchase", "Diamantkauf"],
    ["Diamonds purchase", "Diamantkauf"],
    ["VIP Bonus", "VIP-Bonus"],
    ["Vip Bonus", "VIP-Bonus"],
  ])("translates the stored value %s to %s", (source, expected) => {
    expect(translate("de", de, source)).toBe(expected);
  });

  test.each([
    ["da", da],
    ["de", de],
    ["en", en],
    ["es", es],
    ["fr", fr],
    ["nl", nl],
  ])("has a text for every source in %s", (locale, messages) => {
    expect(translate(locale, messages, "quest")).toBe(messages.sources.quest);
    expect(translate(locale, messages, "Recruitment")).toBe(messages.sources.recruitment);
    expect(translate(locale, messages, "Diamonds purchase")).toBe(
      messages.sources.diamond_purchase,
    );
    expect(translate(locale, messages, "VIP Bonus")).toBe(messages.sources.vip_bonus);
  });

  test("keeps unknown values unchanged", () => {
    expect(translate("de", de, "Sommer-Event 2026")).toBe("Sommer-Event 2026");
    expect(translate("de", de, "")).toBe("");
  });
});
