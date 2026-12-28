import { until } from "../iterators";

import {
  factorial,
  inverseLerp,
  isPrime,
  isSemiprime,
  nCr,
  semifactorial,
  fibonaccis,
  triangle,
} from "./maths";

describe("ilerp", () => {
  it("inverts lerp", () => {
    expect(inverseLerp(0, 100, 75)).toBe(0.75);
    expect(inverseLerp(10, 30, 15)).toBe(0.25);
  });

  it("clamps to 0 and 1", () => {
    expect(inverseLerp(40, 50, 20)).toBe(0);
    expect(inverseLerp(40, 50, 100)).toBe(1);
  });
});

describe("isPrime", () => {
  it("works for first 5 numbers", () => {
    expect(isPrime(0)).toBe(false);
    expect(isPrime(1)).toBe(false);
    expect(isPrime(2)).toBe(true);
    expect(isPrime(3)).toBe(true);
    expect(isPrime(4)).toBe(false);
  });
  it("works for large non-prime", () => {
    expect(isPrime(11 * 13)).toBe(false);
  });
  it("works for large prime", () => {
    expect(isPrime(4253)).toBe(true);
  });
});

describe("isSemiprime", () => {
  it("works for first 5 numbers", () => {
    expect(isSemiprime(0)).toBe(false);
    expect(isSemiprime(1)).toBe(false);
    expect(isSemiprime(2)).toBe(false);
    expect(isSemiprime(3)).toBe(false);
    expect(isSemiprime(4)).toBe(true);
  });

  it("works for larger numbers", () => {
    expect(isSemiprime(2 * 11 * 13)).toBe(false);
    expect(isSemiprime(11 * 13)).toBe(true);
    expect(isSemiprime(17 * 11 * 13)).toBe(false);
    expect(isSemiprime(2 * 59)).toBe(true);
    expect(isSemiprime(17 * 17)).toBe(true);
  });
});

describe("factorial", () => {
  it("works for 0", () => {
    expect(factorial(0)).toBe(1);
  });
  it("works for low numbers", () => {
    expect(factorial(1)).toBe(1);
    expect(factorial(2)).toBe(2);
  });
  it("works for 7", () => {
    expect(factorial(7)).toBe(5040);
  });
});

describe("semifactorial", () => {
  it("works for 0 and 1", () => {
    expect(semifactorial(0)).toBe(1);
    expect(semifactorial(1)).toBe(1);
  });
  it("works for higher numbers", () => {
    expect(semifactorial(9)).toBe(945);
    expect(semifactorial(10)).toBe(3840);
  });
});

describe("nCr", () => {
  it("works", () => {
    expect(nCr(10, 1)).toBe(10);
    expect(nCr(10, 3)).toBe(120);
  });
});

describe("fibonaccis", () => {
  it("gets correct numbers up to 100", () => {
    expect([...until(fibonaccis(), (n) => n > 100)]).toEqual([
      1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89,
    ]);
  });
});

describe("triangle", () => {
  it("gets the nth triangle number", () => {
    expect(triangle(1)).toBe(1);
    expect(triangle(3)).toBe(6);
    expect(triangle(10)).toBe(55);
  });

  it("returns 0 for 0 or below", () => {
    expect(triangle(0)).toBe(0);
    expect(triangle(-3)).toBe(0);
  });
});
