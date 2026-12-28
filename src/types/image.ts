export interface Image {
  name: string;
  path: string;
  alt: string;
  /** Biome identifier (e.g. "savanna") used to pick the habitat color, if the image belongs to a biome. */
  habitat?: string;
}
