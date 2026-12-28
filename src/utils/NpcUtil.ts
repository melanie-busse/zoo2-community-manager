const SOURCE_KEYS: Record<string, string> = {
  quest: "quest",
  recruitment: "recruitment",
  diamondpurchase: "diamond_purchase",
  diamondspurchase: "diamond_purchase",
  vipbonus: "vip_bonus",
};

/**
 * Translates the stored npc source (e.g. "VIP Bonus", "Diamonds purchase").
 * The values are free text with varying spelling, so case, spaces and hyphens are ignored.
 * Unknown values are returned unchanged.
 */
export function translateNpcSource(source: string, t: (key: string) => string): string {
  const key = SOURCE_KEYS[source.toLowerCase().replace(/[^a-z]/g, "")];
  return key ? t(`sources.${key}`) : source;
}
