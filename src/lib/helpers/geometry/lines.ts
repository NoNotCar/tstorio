import type { Vector } from "../vectors";

export type Line = [Vector, Vector];

const orient = (a: Vector, b: Vector, c: Vector) => b.sub(a).cross(c.sub(a));

export const linesIntersect = ([a, b]: Line, [c, d]: Line): boolean =>
  orient(c, d, a) * orient(c, d, b) < 0 &&
  orient(a, b, c) * orient(a, b, d) < 0;

export const lineIntersection = (
  [a, b]: Line,
  [c, d]: Line,
): Vector | undefined => {
  const r = b.sub(a);
  const s = d.sub(c);

  const denom = r.cross(s);

  // Parallel (or collinear)
  if (denom === 0) return;

  const ca = c.sub(a);
  const t = ca.cross(s) / denom;
  const u = ca.cross(r) / denom;

  // Check segment bounds
  if (t < 0 || t > 1 || u < 0 || u > 1) return;

  return a.add(r.mul(t));
};
