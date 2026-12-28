import { BoundedGrid, Grid } from "./grid";
import { vector } from "./vectors";

describe("Grid", () => {
  describe("contiguous", () => {
    it("is true for a single item", () => {
      const grid = new Grid<true>();
      grid.set(vector(0, 0), true);

      expect(grid.contiguous()).toBe(true);
    });

    it("is true for three connected items", () => {
      const grid = new Grid<true>();
      grid.set(vector(0, 0), true);
      grid.set(vector(1, 1), true);
      grid.set(vector(0, 1), true);

      expect(grid.contiguous()).toBe(true);
    });

    it("is false for two items with a gap", () => {
      const grid = new Grid<true>();
      grid.set(vector(0, 0), true);
      grid.set(vector(0, 2), true);

      expect(grid.contiguous()).toBe(false);
    });
  });

  describe("getBounds", () => {
    it("returns all zero for empty grid", () => {
      const g = new Grid();
      expect(g.getBounds()).toEqual({
        maxX: 0,
        maxY: 0,
        minX: 0,
        minY: 0,
      });
    });

    it("returns just position for single position", () => {
      const g = new Grid();
      g.set(vector(2, 3), "hi!");
      expect(g.getBounds()).toEqual({
        minX: 2,
        minY: 3,
        maxX: 2,
        maxY: 3,
      });
    });

    it("returns min and max points", () => {
      const g = new Grid();
      g.set(vector(-4, -2), "hey!");
      g.set(vector(2, 3), "hi!");
      expect(g.getBounds()).toEqual({
        minX: -4,
        minY: -2,
        maxX: 2,
        maxY: 3,
      });
    });

    it("expands empty grid to min size", () => {
      const g = new Grid();
      expect(g.getBounds(vector(2, 4))).toEqual({
        minX: 0,
        minY: 0,
        maxX: 1,
        maxY: 3,
      });
    });

    it("expands grid with points to min size", () => {
      const g = new Grid();
      g.set(vector(-4, -2), "hey!");
      g.set(vector(2, 3), "hi!");
      expect(g.getBounds(vector(4, 8))).toEqual({
        minX: -4,
        minY: -2,
        maxX: 2,
        maxY: 5,
      });
    });
  });

  describe("grab", () => {
    it("grabs positions with correct distance", () => {
      const grid = new BoundedGrid<true>(vector(3, 3));
      grid.fill(() => true);
      grid.del(vector(1, 1));
      const grab = [...grid.grab(vector(0, 1))];
      expect(grab).toHaveLength(8);
      expect(grab.find((g) => g.pos.equals({ x: 1, y: 0 }))?.distance).toBe(2);
      expect(grab.find((g) => g.pos.equals({ x: 1, y: 2 }))?.distance).toBe(2);
      expect(grab.find((g) => g.pos.equals({ x: 2, y: 2 }))?.distance).toBe(3);
      expect(grab.find((g) => g.pos.equals({ x: 2, y: 1 }))?.distance).toBe(4);
    });
  });
});
