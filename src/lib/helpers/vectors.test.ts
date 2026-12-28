import type { WrappingOptions } from "./vectors";

import { around, diagonals, diaground, vector } from "./vectors";

describe("Vector", () => {
  describe("div", () => {
    it("rounds when rounding set to true", () => {
      const result = vector(2, 3).div(vector(3, 1.4), true);
      expect(result).toBe(vector(1, 2));
    });
  });
  describe("aligned", () => {
    it("returns true when aligned", () => {
      expect(vector(1, 0).aligned(vector(1, 0))).toBe(true);
      expect(vector(1, 0).aligned(vector(2, 0))).toBe(true);
      expect(vector(1, 2).aligned(vector(-2, -4))).toBe(true);
    });

    it("returns false when not aligned", () => {
      expect(vector(1, 0).aligned(vector(0, 1))).toBe(false);
      expect(vector(2, 1).aligned(vector(1, 2))).toBe(false);
    });
  });

  describe("mostAligned", () => {
    it("works for around", () => {
      expect(vector(1, 0).mostAligned(around)).toMatchObject({ x: 1, y: 0 });
      expect(vector(2, -1.5).mostAligned(around)).toMatchObject({ x: 1, y: 0 });
      expect(vector(1, -1).mostAligned(around)).toBeUndefined();
    });
    it("works for diagonals", () => {
      expect(vector(2, 1).mostAligned(diagonals)).toMatchObject({ x: 1, y: 1 });
      expect(vector(1, 0).mostAligned(diagonals)).toBeUndefined();
    });
    it("works for diaground", () => {
      expect(vector(1, 1.2).mostAligned(diaground)).toMatchObject({
        x: 1,
        y: 1,
      });
      expect(vector(1, 0.1).mostAligned(diaground)).toMatchObject({
        x: 1,
        y: 0,
      });
    });
  });

  describe("angleTo", () => {
    it("works for 90 degrees", () => {
      expect(vector(0, -1).angleTo(vector(1, 0))).toBe(Math.PI / 2);
    });
    it("works for 180 degrees", () => {
      expect(vector(0, -1).angleTo(vector(0, 1))).toBe(Math.PI);
    });
    it("works for 225 degrees", () => {
      expect(vector(0, -1).angleTo(vector(-1, 1))).toBeCloseTo(
        (Math.PI / 4) * 5,
      );
    });
  });

  describe("wrapped", () => {
    const plane: WrappingOptions = { x: false, y: false };
    it("returns undefined if outside bounds and no wrapping", () => {
      expect(vector(5, 3).wrapped(vector(4, 6), plane)).toBeUndefined();
    });
    const torus: WrappingOptions = { x: true, y: true };
    it("returns same vector if inside bounds", () => {
      const original = vector(1.1, 2.3);
      expect(original.wrapped(vector(7, 7), torus)).toBe(original);
    });

    it("wraps x-wise in torus", () => {
      expect(vector(5, 3).wrapped(vector(4, 6), torus)).toBe(vector(1, 3));
    });

    it("wraps y-wise in torus", () => {
      expect(vector(3, 5).wrapped(vector(6, 4), torus)).toBe(vector(3, 1));
    });

    const mobius: WrappingOptions = { x: "mobius", y: "mobius" };
    it("wraps x-wise in mobius", () => {
      expect(vector(5, 3).wrapped(vector(4, 6), mobius)).toBe(vector(1, 2));
    });

    it("wraps y-wise in torus", () => {
      expect(vector(3, 5).wrapped(vector(6, 4), mobius)).toBe(vector(2, 1));
    });
  });

  describe("wrappedSub", () => {
    it("gets shortest toroidal distance", () => {
      expect(
        vector(1, 2).wrappedSub(vector(1, 0), {
          size: vector(3, 3),
          wrapping: { x: true, y: true },
        }),
      ).toBe(vector(0, -1));
    });

    it("gets shortest toroidal distance across corner", () => {
      expect(
        vector(0, 0).wrappedSub(vector(3, 3), {
          size: vector(4, 4),
          wrapping: { x: true, y: true },
        }),
      ).toBe(vector(1, 1));
    });
  });
});
