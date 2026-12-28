import { vector } from "../vectors";

import { lineIntersection, linesIntersect } from "./lines";

describe("linesIntersect", () => {
  it("works for parallel lines", () => {
    expect(
      linesIntersect(
        [vector(0, 0), vector(1, 0)],
        [vector(-1, 1), vector(2, 1)],
      ),
    ).toBe(false);
  });

  it("works for perpendicular lines", () => {
    expect(
      linesIntersect(
        [vector(-1, 0), vector(1, 0)],
        [vector(0, 1), vector(0, -2)],
      ),
    ).toBe(true);
  });

  it("works for barely crossing lines", () => {
    expect(
      linesIntersect(
        [vector(0, 0), vector(4, 4)],
        [vector(0, 1), vector(4, 3.8)],
      ),
    ).toBe(true);
    expect(
      linesIntersect(
        [vector(0, 0), vector(4, 4)],
        [vector(0, 1), vector(4, 4.2)],
      ),
    ).toBe(false);
  });
});

describe("lineIntersection", () => {
  it("works for parallel lines", () => {
    expect(
      lineIntersection(
        [vector(0, 0), vector(1, 0)],
        [vector(-1, 1), vector(2, 1)],
      ),
    ).toBeUndefined();
  });

  it("works for perpendicular lines", () => {
    expect(
      lineIntersection(
        [vector(-1, 0), vector(1, 0)],
        [vector(0, 1), vector(0, -2)],
      ),
    ).toBe(vector(0, 0));
  });

  it("works for barely crossing lines", () => {
    expect(
      lineIntersection(
        [vector(0, 0), vector(3, 6)],
        [vector(0, 1), vector(4, 7)],
      ),
    ).toBe(vector(2, 4));
    expect(
      lineIntersection(
        [vector(0, 0), vector(4, 4)],
        [vector(0, 1), vector(4, 4.2)],
      ),
    ).toBeUndefined();
  });
});
