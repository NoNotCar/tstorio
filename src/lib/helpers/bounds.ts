import type { IVector } from "./vectors";

export type FullBounds = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};

export const extendBounds = (bounds: FullBounds, pos: IVector) => {
  if (pos.x < bounds.minX) {
    bounds = { ...bounds, minX: pos.x };
  }
  if (pos.x > bounds.maxX) {
    bounds = { ...bounds, maxX: pos.x };
  }
  if (pos.y < bounds.minY) {
    bounds = { ...bounds, minY: pos.y };
  }
  if (pos.y > bounds.maxY) {
    bounds = { ...bounds, maxY: pos.y };
  }
  return bounds;
};

export const withinBounds = (bounds: FullBounds, pos: IVector) =>
  pos.x >= bounds.minX &&
  pos.x <= bounds.maxX &&
  pos.y >= bounds.minY &&
  pos.y <= bounds.maxY;

export const getBounds = (poss: Iterable<IVector>): FullBounds => {
  let bounds: FullBounds | undefined;
  for (const p of poss) {
    if (bounds) {
      bounds = extendBounds(bounds, p);
    } else {
      bounds = { minX: p.x, minY: p.y, maxX: p.x, maxY: p.y };
    }
  }
  return bounds ?? { minX: 0, minY: 0, maxX: 0, maxY: 0 };
};
