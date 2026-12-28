import { Fraction } from "./fractions";

describe("Fraction", () => {
  describe("constructor", () => {
    it("constructs with valid numerator and denominator", () => {
      expect(() => new Fraction(1, 2)).not.toThrow();
    });

    it("throws if denominator is zero", () => {
      expect(() => new Fraction(1, 0)).toThrow();
    });

    it("throws if numerator or denominator is not integer", () => {
      expect(() => new Fraction(1.5, 2)).toThrow();
      expect(() => new Fraction(1, 2.5)).toThrow();
    });

    it("normalizes negative denominator", () => {
      const f = new Fraction(1, -3);
      expect(f.numerator).toBe(-1);
      expect(f.denominator).toBe(3);
    });

    it("returns 0/1 if numerator is 0", () => {
      const f = new Fraction(0, 5);
      expect(f.numerator).toBe(0);
      expect(f.denominator).toBe(1);
    });
  });

  describe("addition", () => {
    it("adds another fraction", () => {
      const a = new Fraction(1, 2);
      const b = new Fraction(1, 3);
      const result = a.add(b);
      expect(result).toEqual(new Fraction(5, 6));
    });

    it("adds a number", () => {
      const a = new Fraction(1, 2);
      const result = a.add(2);
      expect(result).toEqual(new Fraction(5, 2));
    });

    it("returns instance of subclass", () => {
      class SF extends Fraction {}
      const sf1 = new SF(1, 2);
      expect(sf1.add(1)).toBeInstanceOf(SF);
      expect(sf1.add(new SF(3, 4))).toBeInstanceOf(SF);
    });
  });

  describe("multiplication", () => {
    it("multiplies by another fraction", () => {
      const a = new Fraction(2, 3);
      const b = new Fraction(3, 4);
      const result = a.mul(b);
      expect(result).toEqual(new Fraction(1, 2));
    });

    it("multiplies by a number", () => {
      const a = new Fraction(3, 4);
      const result = a.mul(2);
      expect(result).toEqual(new Fraction(3, 2));
    });
  });
});
