import type { HexBasis } from "./hex";

import {
  fromGridPos,
  hexAround,
  hexRotate,
  primaryDirection,
  toGridPos,
} from "./hex";
import { vector } from "./vectors";

describe("primaryDirection", () => {
  it("returns the direction for unit vectors", () => {
    for (const unit of hexAround) {
      expect(primaryDirection(unit)).toBe(unit);
    }
  });

  it("returns undefined for ambiguous vectors", () => {
    for (const ambiguous of [vector(-1, 1), vector(1, 2), vector(-2, -1)]) {
      expect(primaryDirection(ambiguous)).toBeUndefined();
    }
  });
});

describe("hexRotate", () => {
  it("works for unit vectors", () => {
    for (const [idx, unit] of hexAround.entries()) {
      expect(hexRotate(unit, -1)).toBe(hexAround[(idx + 1) % 6]);
      expect(hexRotate(unit)).toBe(hexAround.at(idx - 1));
    }
  });

  it("works for larger vectors", () => {
    expect(hexRotate(vector(-1, -2))).toBe(vector(-2, -1));
    let v = vector(4, -3);
    for (let i = 0; i < 6; i++) {
      v = hexRotate(v, -1);
    }
    expect(v).toBe(vector(4, -3));
  });
});

describe("toGridPos", () => {
  const basis: HexBasis = { xv: vector(15, 0), yv: vector(-7.5, 13) };
  it("works for point on x axis", () => {
    expect(toGridPos(vector(15 * 3.45, 0), basis)).toBe(vector(3, 0));
  });
  it("works for point on y axis", () => {
    expect(toGridPos(basis.yv.mul(-2.45), basis)).toBe(vector(0, -2));
  });
  it("works for point on x-y axis", () => {
    expect(toGridPos(basis.yv.add(basis.xv).mul(6.45), basis)).toBe(
      vector(6, 6),
    );
  });
  it("works for bad bubble case", () => {
    const original = vector(27.274650521754467, 19.137277752266904);
    const snapped = toGridPos(original, basis);
    const l2 = fromGridPos(snapped, basis).l2(original);
    for (const h of hexAround) {
      expect(fromGridPos(snapped.add(h), basis).l2(original)).toBeGreaterThan(
        l2,
      );
    }
  });
  describe("vertical y case", () => {
    const vBasis: HexBasis = { xv: vector(13, 7.5), yv: vector(0, -15) };
    it("works for point on x axis", () => {
      expect(toGridPos(vBasis.xv.mul(3.45), vBasis)).toBe(vector(3, 0));
    });
    it("works for point on y axis", () => {
      expect(toGridPos(vBasis.yv.mul(-2.45), vBasis)).toBe(vector(0, -2));
    });
    it("works for point on x-y axis", () => {
      expect(toGridPos(vBasis.yv.add(vBasis.xv).mul(6.45), vBasis)).toBe(
        vector(6, 6),
      );
    });
  });
});
