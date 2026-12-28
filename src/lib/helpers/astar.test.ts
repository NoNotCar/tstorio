import { pathFind } from "./astar";
import { BoundedGrid, VectorSet } from "./grid";
import { vector, Vector } from "./vectors";

describe("A* Pathfinding", () => {
  it("works in a line", () => {
    const testGrid = new BoundedGrid<boolean>({ maxX: 3, maxY: 0 });

    const path = pathFind(testGrid, new Vector(0, 0), new Vector(3, 0));

    expect(path?.score).toBe(3);
    expect(path?.path).toHaveLength(4);
    expect(path?.path?.map((v) => v.hash)).toEqual([
      "0,0",
      "1,0",
      "2,0",
      "3,0",
    ]);
  });

  it("works with an obstacle", () => {
    const testGrid = new BoundedGrid<boolean>({ maxX: 3, maxY: 1 });
    testGrid.set(new Vector(1, 0), true);

    const path = pathFind(testGrid, new Vector(0, 0), new Vector(3, 0));
    expect(path?.score).toBe(5);
    expect(path?.path?.map((v) => v.hash)).toMatchInlineSnapshot(`
			[
			  "0,0",
			  "0,1",
			  "1,1",
			  "2,1",
			  "2,0",
			  "3,0",
			]
		`);
  });

  it("returns undefined path and score if no path", () => {
    const testGrid = new BoundedGrid<boolean>({ maxX: 3, maxY: 0 });
    testGrid.set(new Vector(1, 0), true);

    const { path, score } = pathFind(
      testGrid,
      new Vector(0, 0),
      new Vector(3, 0),
    );

    expect(path).toBeUndefined();
    expect(score).toBeUndefined();
  });

  it("works with vectorSet grid", () => {
    const testGrid = new BoundedGrid<VectorSet>(vector(2, 2));
    testGrid.set(vector(0, 0), new VectorSet([vector(1, 0)]));
    testGrid.set(vector(1, 0), new VectorSet([vector(0, 1)]));
    testGrid.set(vector(1, 1), new VectorSet([vector(-1, 0)]));
    testGrid.set(vector(0, 1), new VectorSet([]));
    const { path, score } = pathFind(testGrid, vector(0, 0), vector(0, 1));
    expect(path).toHaveLength(4);
    expect(score).toBe(3);
  });
});
