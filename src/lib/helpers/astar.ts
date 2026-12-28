import type { BoundedGrid } from "./grid";
import type { Vector } from "./vectors";

import { VectorSet } from "./grid";
import { Grid } from "./grid";
import { around } from "./vectors";

const getPath = (cameFrom: Grid<Vector>, current: Vector) => {
  const result = [current];
  let cpos = cameFrom.get(current);
  while (cpos) {
    result.push(cpos);
    cpos = cameFrom.get(cpos);
  }
  return result.reverse();
};

const manhattan = (a: Vector, b: Vector) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
type SuccessfulResult = {
  path: Vector[];
  score: number;
};
type UnsuccesfulResult = {
  path?: undefined;
  score?: undefined;
};
export const pathFind = (
  grid: BoundedGrid<boolean | number | VectorSet>,
  start: Vector,
  end: Vector,
): SuccessfulResult | UnsuccesfulResult => {
  const openSet: Vector[] = [start];

  const cameFrom = new Grid<Vector>();

  const gScore = new Grid<number>();
  gScore.set(start, 0);

  const fScore = new Grid<number>();
  fScore.set(start, 0);

  while (openSet.length) {
    const current = openSet.reduce((b, c) =>
      (fScore.get(c) ?? Infinity) <= (fScore.get(b) ?? Infinity) ? c : b,
    );
    if (end.equals(current)) {
      return { path: getPath(cameFrom, current), score: fScore.get(current)! };
    }
    const idx = openSet.indexOf(current);
    openSet.splice(idx, 1);
    const co = grid.get(current);
    const validDirs = co instanceof VectorSet ? co : around;
    for (const a of validDirs) {
      const tpos = current.add(a);
      let score = 1;
      if (grid.has(tpos)) {
        const occupant = grid.get(tpos);
        if (occupant === undefined || occupant === true) {
          continue;
        } else if (typeof occupant === "number") {
          score = Math.max(1, occupant);
        }
      }
      const tentG = gScore.get(current)! + score;
      if (tentG < (gScore.get(tpos) ?? Infinity)) {
        cameFrom.set(tpos, current);
        gScore.set(tpos, tentG);
        fScore.set(tpos, tentG + manhattan(tpos, end));
        if (!openSet.some((v) => v.equals(tpos))) {
          openSet.push(tpos);
        }
      }
    }
  }
  return {};
};
