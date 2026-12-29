const SOURCE_KEYS: Record<string, string> = {
  quest: "quest",
  recruitment: "recruitment",
  diamondpurchase: "diamond_purchase",
  diamondspurchase: "diamond_purchase",
  vipbonus: "vip_bonus",
};

/** Selectable sources: `value` is stored in the database, `key` is the translation key. */
const NPC_SOURCES = [
  { value: "Quest", key: "quest" },
  { value: "Recruitment", key: "recruitment" },
  { value: "Diamond purchase", key: "diamond_purchase" },
  { value: "VIP Bonus", key: "vip_bonus" },
];

const findSourceKey = (source: string): string | undefined =>
  SOURCE_KEYS[source.toLowerCase().replace(/[^a-z]/g, "")];

/**
 * Translates the stored npc source (e.g. "VIP Bonus", "Diamonds purchase").
 * The values are free text with varying spelling, so case, spaces and hyphens are ignored.
 * Unknown values are returned unchanged.
 */
export function translateNpcSource(source: string, t: (key: string) => string): string {
  const key = findSourceKey(source);
  return key ? t(`sources.${key}`) : source;
}

/** Maps spelling variants to the selectable value; unknown values are returned unchanged. */
export function normalizeNpcSource(source: string): string {
  const key = findSourceKey(source);
  return NPC_SOURCES.find((s) => s.key === key)?.value ?? source;
}

/**
 * Options for the source select box. An unknown current value is added as its own option,
 * so it is not lost when the npc is saved.
 */
export function getNpcSourceOptions(
  t: (key: string) => string,
  currentSource = "",
): { value: string; label: string }[] {
  const options = NPC_SOURCES.map((s) => ({ value: s.value, label: t(`sources.${s.key}`) }));
  if (currentSource.trim() && !findSourceKey(currentSource)) {
    options.push({ value: currentSource, label: currentSource });
  }
  return options;
}
