import type { Vector } from "$lib/helpers/vectors";

import { cachedFn } from "$lib/helpers/caching";
import { around, diaground, vector } from "$lib/helpers/vectors";

export type Polyomino = readonly Vector[];
export const hashPolyomino = (p: Polyomino): string => {
  const mpos = p.reduce((mv, cv) =>
    vector(Math.min(cv.x, mv.x), Math.min(cv.y, mv.y)),
  );
  const normalised = p.map((v) => v.sub(mpos));
  return normalised
    .map((v) => v.hash)
    .sort((a, b) => a.localeCompare(b))
    .join(";");
};

export const samePolyomino = (p1: Polyomino, p2: Polyomino) => {
  if (p1.length !== p2.length) return false;
  const h1 = hashPolyomino(p1);
  for (let r = 0; r < 4; r++) {
    const h2 = hashPolyomino(p1.map((p) => p.rotate(r)));
    if (h1 === h2) return false;
  }
  return true;
};

export const centerPolyomino = (p: Polyomino) => {
  const centroid = vector(0, 0);
  for (const npos of p) {
    centroid.add(npos);
  }
  centroid.div(p.length, true);
  return p.map((v) => v.sub(centroid));
};

const polyGen = (adj: typeof around) => {
  const fn = cachedFn((size: number): Polyomino[] => {
    const result: Polyomino[] = [];
    if (size < 1) {
      throw new Error("can't generate zerominoes");
    }
    if (size === 1) {
      return [[vector(0, 0)]];
    }
    const bases = fn(size - 1);
    const has = new Set<string>();
    for (const b of bases) {
      for (const bpos of b) {
        nextpiece: for (const a of adj) {
          const tp = bpos.add(a);
          if (!b.includes(tp)) {
            const possible = [...b, tp];
            for (let r = 0; r < 4; r++) {
              const rotated = possible.map((v) => v.rotate(r));
              const hash = hashPolyomino(rotated);
              if (has.has(hash)) {
                continue nextpiece;
              }
            }
            result.push(centerPolyomino(possible));
            has.add(hashPolyomino(possible));
          }
        }
      }
    }
    return result;
  });
  return fn;
};

export const polyominoes = polyGen(around);
export const diagominoes = polyGen(diaground);

export const tetrominoes = polyominoes(4);
export const pentominoes = polyominoes(5);
