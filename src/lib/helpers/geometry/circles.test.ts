import { vector } from "../vectors";

import { Circle } from "./circles";

describe("Circle", () => {
  describe("intersectsLine", () => {
    it("works for simple x-axis case", () => {
      expect(
        new Circle(vector(0, 0), 1).intersectsLine([
          vector(-2, 0),
          vector(2, 0),
        ]),
      ).toBe(true);
    });

    it("works for tangent", () => {
      expect(
        new Circle(vector(0, 0), 1).intersectsLine([
          vector(-2, 1),
          vector(2, 1),
        ]),
      ).toBe(true);
    });

    it("works for slanted line", () => {
      const circle = new Circle(vector(0, 0), 5);
      expect(circle.intersectsLine([vector(-6, 0), vector(0, 12)])).toBe(false);
      expect(circle.intersectsLine([vector(-5.3, 0), vector(0, 12)])).toBe(
        true,
      );
    });

    it("works for non-origin circle", () => {
      const circle = new Circle(vector(2, 4), 3);
      expect(circle.intersectsLine([vector(-4, 0), vector(0, 6)])).toBe(true);
      expect(circle.intersectsLine([vector(-4.6, 0), vector(0, 7)])).toBe(
        false,
      );
      expect(circle.intersectsLine([vector(-1, 0), vector(0, 1)])).toBe(false);
    });
  });
});
