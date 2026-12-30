import type { TileData } from "./tile";

import { sortedBy } from "$lib/helpers/iterators";

export class TileRegistry {
  nextTileId = 1;
  private map = new Map<number, TileData>();
  readonly drawOrder: number[] = [];
  private dom?: Map<number, number>;

  addTile(data: TileData) {
    const tileId = this.nextTileId;
    this.nextTileId++;
    this.map.set(tileId, data);
    const oI = this.drawOrder.findIndex(
      (id) => (this.getData(id).zIndex ?? 0) < (data.zIndex ?? 0),
    );
    if (oI === -1) {
      this.drawOrder.unshift(tileId);
    } else {
      this.drawOrder.splice(oI + 1, 0, tileId);
    }
    delete this.dom;
    return tileId;
  }

  getData(id: number): TileData {
    const data = this.map.get(id);
    if (!data) throw new Error(`Tile data for ID ${id} not found`);
    return data;
  }

  getDrawData(tileIds: number[]) {
    this.dom ??= new Map(this.drawOrder.map((id, i) => [id, i]));
    return sortedBy(tileIds, (id) => this.dom!.get(id) ?? 0).map((tId) =>
      this.getData(tId),
    );
  }
}
