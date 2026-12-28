import { Counter } from "../maps";

import { gcd, lcm, factorise, isPrime } from "./factors";

describe("gcd", () => {
  it("returns the greatest common divisor of two numbers", () => {
    expect(gcd(6, 9)).toBe(3);
    expect(gcd(9, 6)).toBe(3);
    expect(gcd(3, 5)).toBe(1);
    expect(gcd(0, 5)).toBe(5);
    expect(gcd(5, 0)).toBe(5);
    expect(gcd(17, 17)).toBe(17);
  });

  it("works for more than two numbers", () => {
    expect(gcd(6, 9, 12)).toBe(3);
    expect(gcd(6, 9, 12, 14)).toBe(1);
  });

  it("ignores undefined values", () => {
    expect(gcd(6, 9, undefined, 12)).toBe(3);
  });

  it("handles infinity", () => {
    expect(gcd(Infinity, 9)).toBe(9);
    expect(gcd(6, Infinity, 3)).toBe(3);
    expect(gcd(Infinity, Infinity)).toBe(Infinity);
  });

  it("throws an error if either number is negative", () => {
    expect(() => gcd(-6, 9)).toThrow();
    expect(() => gcd(6, -9)).toThrow();
  });

  it("returns 0 for non-integers", () => {
    expect(gcd(6.5, 9)).toBe(0);
    expect(gcd(6, 9.5)).toBe(0);
  });
});

describe("lcm", () => {
  it("returns the least common multiple of two numbers", () => {
    expect(lcm(6, 9)).toBe(18);
    expect(lcm(9, 6)).toBe(18);
    expect(lcm(3, 5)).toBe(15);
    expect(lcm(0, 5)).toBe(0);
    expect(lcm(5, 0)).toBe(0);
    expect(lcm(17, 17)).toBe(17);
  });

  it("works for more than two numbers", () => {
    expect(lcm(6, 9, 12)).toBe(36);
    expect(lcm(6, 9, 12, 14)).toBe(252);
  });

  it("ignores undefined values", () => {
    expect(lcm(6, 9, undefined, 12)).toBe(36);
  });

  it("handles infinity", () => {
    expect(lcm(Infinity, 9)).toBe(Infinity);
    expect(lcm(6, Infinity, 3)).toBe(Infinity);
    expect(lcm(Infinity, Infinity)).toBe(Infinity);
  });

  it("throws an error if either number is negative", () => {
    expect(() => lcm(-6, 9)).toThrow();
    expect(() => lcm(6, -9)).toThrow();
  });

  it("returns infinity for non-integers", () => {
    expect(lcm(6.5, 9)).toBe(Infinity);
    expect(lcm(6, 9.5)).toBe(Infinity);
  });
});

describe("factorise", () => {
  it("works for a composite number", () => {
    expect(factorise(58328)).toEqual(
      new Counter(
        new Map([
          [2, 3],
          [23, 1],
          [317, 1],
        ]),
      ),
    );
  });

  it("works for a prime number", () => {
    expect(factorise(29)).toEqual(new Counter(new Map([[29, 1]])));
  });
});

describe("isPrime", () => {
  it("is false for 1", () => {
    expect(isPrime(1)).toBe(false);
  });
  it("is true for a prime", () => {
    expect(isPrime(101)).toBe(true);
  });
  it("is false for a composite number", () => {
    expect(isPrime(37 * 101)).toBe(false);
  });
});
