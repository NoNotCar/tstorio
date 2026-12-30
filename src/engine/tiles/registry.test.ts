import type { TileData } from "./tile";

import { UltraTile } from "$lib/rendering/ultratile";

import { TileRegistry } from "./registry";

const lava: TileData = {
  name: "Lava",
  image: new UltraTile("lava.png"),
  zIndex: -10,
};

const grass: TileData = {
  name: "Grass",
  image: new UltraTile("grass.png"),
};

const sand: TileData = {
  name: "Sand",
  image: new UltraTile("sand.png"),
};

const cloud: TileData = {
  name: "Cloud",
  image: new UltraTile("cloud.png"),
  zIndex: 10,
};

describe("TileRegistry", () => {
  it("handles adding tile before existing draw order", () => {
    const t = new TileRegistry();
    t.addTile(grass);
    t.addTile(lava);
    expect(t.drawOrder).toEqual([2, 1]);
  });

  it("handles adding tile after existing draw order", () => {
    const t = new TileRegistry();
    t.addTile(lava);
    t.addTile(grass);
    expect(t.drawOrder).toEqual([1, 2]);
  });

  it("handles adding lots of tiles", () => {
    const t = new TileRegistry();
    t.addTile(grass);
    t.addTile(cloud);
    t.addTile(lava);
    t.addTile(sand);
    expect(t.drawOrder[0]).toBe(3);
    expect(t.drawOrder.at(-1)).toBe(2);
    expect(t.drawOrder).toMatchInlineSnapshot(`
      [
        3,
        4,
        1,
        2,
      ]
    `);
  });

  it("orders tile ids in draw order", () => {
    const t = new TileRegistry();
    t.addTile(lava);
    t.addTile(grass);
    expect(t.getDrawData([1, 2]).map((i) => i.name)).toEqual(["Lava", "Grass"]);
    expect(t.getDrawData([2, 1]).map((i) => i.name)).toEqual(["Lava", "Grass"]);
  });
});
