import { describe, expect, it } from "vitest";

import { vector } from "../vectors";

import { Circle } from "./circles";
import { Polygon } from "./polygons";

describe("Polygon", () => {
  describe("intersectsPolygon", () => {
    it("returns true for overlapping squares", () => {
      const a = new Polygon([
        vector(0, 0),
        vector(4, 0),
        vector(4, 4),
        vector(0, 4),
      ]);
      const b = new Polygon([
        vector(2, 2),
        vector(6, 2),
        vector(6, 6),
        vector(2, 6),
      ]);

      expect(a.intersectsPolygon(b)).toBe(true);
    });

    it("returns false for separated squares", () => {
      const a = new Polygon([
        vector(0, 0),
        vector(2, 0),
        vector(2, 2),
        vector(0, 2),
      ]);
      const b = new Polygon([
        vector(5, 5),
        vector(7, 5),
        vector(7, 7),
        vector(5, 7),
      ]);

      expect(a.intersectsPolygon(b)).toBe(false);
    });

    it("returns true when one polygon is fully inside another", () => {
      const outer = new Polygon([
        vector(0, 0),
        vector(10, 0),
        vector(10, 10),
        vector(0, 10),
      ]);
      const inner = new Polygon([
        vector(3, 3),
        vector(4, 3),
        vector(4, 4),
        vector(3, 4),
      ]);

      expect(outer.intersectsPolygon(inner)).toBe(true);
    });

    it("returns true when polygons touch at an edge", () => {
      const a = new Polygon([
        vector(0, 0),
        vector(2, 0),
        vector(2, 2),
        vector(0, 2),
      ]);
      const b = new Polygon([
        vector(2, 0),
        vector(4, 0),
        vector(4, 2),
        vector(2, 2),
      ]);

      expect(a.intersectsPolygon(b)).toBe(true);
    });

    it("returns true when polygons touch at a single point", () => {
      const a = new Polygon([
        vector(0, 0),
        vector(2, 0),
        vector(2, 2),
        vector(0, 2),
      ]);
      const b = new Polygon([
        vector(2, 2),
        vector(4, 2),
        vector(4, 4),
        vector(2, 4),
      ]);

      expect(a.intersectsPolygon(b)).toBe(true);
    });

    it("returns true for intersecting triangles", () => {
      const a = new Polygon([vector(0, 0), vector(5, 0), vector(2.5, 5)]);
      const b = new Polygon([vector(2, 2), vector(7, 2), vector(4, 6)]);

      expect(a.intersectsPolygon(b)).toBe(true);
    });

    it("returns false for polygons that are very close but not touching", () => {
      const a = new Polygon([
        vector(0, 0),
        vector(1, 0),
        vector(1, 1),
        vector(0, 1),
      ]);
      const b = new Polygon([
        vector(1.001, 0),
        vector(2.001, 0),
        vector(2.001, 1),
        vector(1.001, 1),
      ]);

      expect(a.intersectsPolygon(b)).toBe(false);
    });
  });

  describe("isValid", () => {
    it("returns true for triangle", () => {
      expect(
        new Polygon([vector(0, -1), vector(1, 0), vector(-1, 0)]).isValid(),
      ).toBe(true);
    });

    it("returns false for incorrect winding", () => {
      expect(
        new Polygon([vector(0, -1), vector(-1, 0), vector(1, 0)]).isValid(),
      ).toBe(false);
    });

    it("returns false for self-intersecting polygon", () => {
      expect(
        new Polygon([
          vector(1, 1),
          vector(0, 0),
          vector(1, 0),
          vector(0, 1),
        ]).isValid(),
      ).toBe(false);
    });

    it("returns false for convex polygon", () => {
      expect(
        new Polygon([
          vector(0, -1),
          vector(0.5, 0.5),
          vector(1, -1),
          vector(1, 0),
          vector(0, 0),
        ]).isValid(),
      ).toBe(false);
    });
  });

  describe("fromRect", () => {
    it("generates valid polygon", () => {
      expect(
        Polygon.fromRect({
          topLeft: vector(-1, -3),
          size: vector(4, 5),
        }).isValid(),
      ).toBe(true);
    });
  });

  describe("classifyCircle", () => {
    const square = new Polygon([
      vector(0, 0),
      vector(10, 0),
      vector(10, 10),
      vector(0, 10),
    ]);

    it("returns inside for a fully contained circle", () => {
      const circle = new Circle(vector(5, 5), 2);

      expect(square.classifyCircle(circle)).toBe("inside");
    });

    it("returns intersecting when touching an edge from inside", () => {
      const circle = new Circle(vector(2, 5), 3);

      expect(square.classifyCircle(circle)).toBe("intersect");
    });

    it("returns intersecting when overlapping from outside", () => {
      const circle = new Circle(vector(-1, 5), 2);

      expect(square.classifyCircle(circle)).toBe("intersect");
    });

    it("returns outside when fully separated", () => {
      const circle = new Circle(vector(-5, 5), 1);

      expect(square.classifyCircle(circle)).toBe("outside");
    });

    it("returns intersecting when touching a corner", () => {
      const circle = new Circle(vector(-1, -1), Math.sqrt(2));

      expect(square.classifyCircle(circle)).toBe("intersect");
    });

    it("returns inside for a tiny circle near the edge", () => {
      const circle = new Circle(vector(1, 5), 0.5);

      expect(square.classifyCircle(circle)).toBe("inside");
    });

    it("works with clockwise polygons", () => {
      const clockwiseSquare = new Polygon([
        vector(0, 0),
        vector(0, 10),
        vector(10, 10),
        vector(10, 0),
      ]);

      const circle = new Circle(vector(5, 5), 2);

      expect(clockwiseSquare.classifyCircle(circle)).toBe("inside");
    });

    it("handles triangles correctly", () => {
      const triangle = new Polygon([
        vector(0, 0),
        vector(10, 0),
        vector(5, 10),
      ]);

      const circle = new Circle(vector(5, 3), 1);

      expect(triangle.classifyCircle(circle)).toBe("inside");
    });

    it("detects intersection with triangle edge", () => {
      const triangle = new Polygon([
        vector(0, 0),
        vector(10, 0),
        vector(5, 10),
      ]);

      const circle = new Circle(vector(5, 1), 2);

      expect(triangle.classifyCircle(circle)).toBe("intersect");
    });
  });

  describe("getSkin", () => {
    it("returns skin for square", () => {
      const skin = Polygon.fromRect({
        topLeft: vector(-1, -1),
        size: vector(2, 2),
      }).getSkin(0.1, 8);
      expect(skin.isValid()).toBe(true);
      expect(skin.sides).toBe(12);
    });
  });

  // describe('convexDecomposition', () => {
  // 	it('decomposes a kite', () => {
  // 		const decomposed = new Polygon([
  // 			vector(-1, 0),
  // 			vector(0, -2),
  // 			vector(1, 0),
  // 			vector(0, -1)
  // 		]).convexDecomposition();
  // 		expect(decomposed).toHaveLength(2);
  // 		expect(decomposed.every((p) => p.isValid())).toBe(true);
  // 		expect(decomposed.map((p) => p.points)).toEqual([
  // 			[vector(0, -2), vector(1, 0), vector(0, -1)],
  // 			[vector(0, -1), vector(-1, 0), vector(0, -2)]
  // 		]);
  // 	});
  // });

  describe("sliced", () => {
    const square = Polygon.fromRect({
      topLeft: vector(-1, -1),
      size: vector(2, 2),
    });
    it("slices a square", () => {
      const sliced = [...square.sliced([vector(-2, 1), vector(2, -1)])];
      expect(sliced).toHaveLength(2);
      expect(sliced.every((s) => s.isValid())).toBe(true);
      expect(sliced.map((s) => s.points)).toEqual([
        [vector(1, -0.5), vector(1, 1), vector(-1, 1), vector(-1, 0.5)],
        [vector(-1, 0.5), vector(-1, -1), vector(1, -1), vector(1, -0.5)],
      ]);
    });

    it("does not double include points", () => {
      const sliced = [...square.sliced([vector(-2, -2), vector(2, 2)])];
      expect(sliced).toHaveLength(2);
      expect(sliced.every((s) => s.isValid())).toBe(true);
      expect(sliced.every((s) => s.points.length === 3)).toBe(true);
      expect(sliced.map((s) => s.points)).toEqual([
        [vector(-1, -1), vector(1, -1), vector(1, 1)],
        [vector(1, 1), vector(-1, 1), vector(-1, -1)],
      ]);
    });
  });
});
