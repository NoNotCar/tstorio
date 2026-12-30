import type { UltraTile } from "$lib/rendering/ultratile";

export interface TileData {
  name: string;
  image: UltraTile;
  zIndex?: number;
}
