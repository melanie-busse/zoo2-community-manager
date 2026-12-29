/**
 * Icons on the wiki page "Animals" and the origin identifier they stand for.
 * Keys are the file names without extension, in lower case and with underscores.
 */
const ORIGIN_BY_ICON: Record<string, string> = {
  academy_icon: "academy",
  premium_animal_icon: "premium",
  premium_grayed_out_icon: "former_premium",
  vip_icon: "vip",
  vip_grayed_out_icon: "former_vip",
  calendar_icon: "calender",
  event_icon: "event",
  level_up_icon: "level-up",
  quest_icon: "quest",
  coin_chest_icon: "rar-chest",
  epic_icon_e: "epic-chest",
  retro_icon1: "retro-chest",
  legendary_icon1: "legendary-chest",
  friendship_icon: "friendship-chest",
  prize_wheel_icon: "prize-wheel",
  shop_icon: "shop",
  ice_cream_icon: "ice-cream",
  penguin_icon: "seasonspass",
  season_pass_bonus_prize: "seasonspass-bonus-prize",
  cw_icon: "conservation-week",
  rescue_center_icon: "rescue-center",
  collections_icon: "collections",
};

/** Icons that say something else about the animal: needed for a collection, has special coats. */
const ICONS_WITHOUT_ORIGIN = new Set(["collections_complete_stamp", "sp"]);

/** All origins the wiki can tell us about. Others (e.g. "contest") are only maintained by hand. */
const WIKI_ORIGINS = new Set(Object.values(ORIGIN_BY_ICON));

const toIconKey = (fileName: string) =>
  fileName
    .trim()
    .replace(/\.[a-z]+$/i, "")
    .replace(/[\s_]+/g, "_")
    .toLowerCase();

/** Maps icon file names to origin identifiers and reports icons that are not known yet. */
export function mapIconsToOrigins(icons: string[]): {
  identifiers: string[];
  unknownIcons: string[];
} {
  const identifiers = new Set<string>();
  const unknownIcons = new Set<string>();

  for (const icon of icons) {
    const key = toIconKey(icon);
    if (ORIGIN_BY_ICON[key]) identifiers.add(ORIGIN_BY_ICON[key]);
    else if (!ICONS_WITHOUT_ORIGIN.has(key)) unknownIcons.add(icon);
  }
  return { identifiers: [...identifiers], unknownIcons: [...unknownIcons] };
}

/**
 * Origins an existing animal has after an update from the wiki.
 * Origins the wiki does not know stay; without any result from the wiki everything stays.
 */
export function mergeOriginIds(
  wikiOriginIds: number[],
  existing: { id: number; identifier: string | null }[],
): number[] {
  const kept =
    wikiOriginIds.length > 0
      ? existing.filter((origin) => !WIKI_ORIGINS.has(origin.identifier ?? ""))
      : existing;
  return [...new Set([...wikiOriginIds, ...kept.map((origin) => origin.id)])];
}
