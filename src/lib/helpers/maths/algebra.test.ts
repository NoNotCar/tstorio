import { solveQuadratic } from "./algebra";

describe("solveQuadratic", () => {
  it("returns undefined if no real solutions", () => {
    expect(solveQuadratic(1, 1, 1)).toEqual([]);
  });

  it("returns correct solutions", () => {
    const solutions = solveQuadratic(-3, 2, 4);
    expect(solutions).toBeDefined();
    const [s1, s2] = solutions;
    expect(s1).toBeCloseTo(-0.868517);
    expect(s2).toBeCloseTo(1.535184);
  });
});
