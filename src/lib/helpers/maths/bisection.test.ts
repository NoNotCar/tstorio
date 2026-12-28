import { bisect } from "./bisection";

describe("bisection", () => {
  it("finds pi", () => {
    expect(bisect((n) => n > Math.PI, { tolerance: 1e-6 })).toBeCloseTo(
      Math.PI,
    );
  });

  it("handles always false case", () => {
    expect(bisect(() => false, { tolerance: 1 })).toBe(Infinity);
  });
});
