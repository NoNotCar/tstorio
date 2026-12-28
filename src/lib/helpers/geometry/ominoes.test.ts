import { polyominoes, pentominoes, tetrominoes, diagominoes } from "./ominoes";

describe("polyomino generator", () => {
  it("generates the monomino", () => {
    const monos = polyominoes(1);
    expect(monos).toHaveLength(1);
  });

  it("generates the domino", () => {
    const dominoes = polyominoes(2);
    expect(dominoes).toHaveLength(1);
  });

  it("generates the triominoes", () => {
    const trios = polyominoes(3);
    expect(trios).toHaveLength(2);
  });

  it("generates the tetrominoes", () => {
    expect(tetrominoes).toHaveLength(7);
  });

  it("generates the pentominoes", () => {
    expect(pentominoes).toHaveLength(18);
  });

  it("does not generate multiple times", () => {
    expect(polyominoes(4)).toBe(polyominoes(4));
  });

  it("generates the tetrakings", () => {
    expect(diagominoes(4)).toHaveLength(34);
  });
});
