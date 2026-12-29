/* eslint-disable @typescript-eslint/no-use-before-define */
import { CacheMap } from "./caching";
import { minBy, sumBy } from "./iterators";
import { clamp, lerp, pmod } from "./maths/maths";
import { refine } from "./null";

export interface IVector {
  x: number;
  y: number;
}

export type SVector = {
  x: number;
  y: number;
};

export const hashVector = (x: number, y: number) => `${x},${y}`;

const ratio = (n1: number, n2: number) => {
  if (n1 === 0 || n2 === 0) {
    return undefined;
  }
  return n1 / n2;
};

type RoundingOption = boolean | "floor" | "ceil";
const round = (n: number, r: Exclude<RoundingOption, false>) => {
  if (r === true) {
    return Math.round(n);
  }
  return Math[r](n);
};

type WrappingOption = boolean | "mobius";
export type WrappingOptions = {
  x: WrappingOption;
  y: WrappingOption;
};

export const planeWrap: WrappingOptions = { x: false, y: false };
export const toroidalWrap: WrappingOptions = { x: true, y: true };

export class Vector implements IVector {
  readonly x: number;
  readonly y: number;
  readonly hash: string;
  readonly length: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.hash = hashVector(x, y);
    this.length = Math.abs(x) + Math.abs(y);
  }

  static sum(vs: readonly IVector[]) {
    return vector(
      sumBy(vs, (v) => v.x),
      sumBy(vs, (v) => v.y),
    );
  }

  within(other: IVector) {
    return this.x >= 0 && this.y >= 0 && this.x < other.x && this.y < other.y;
  }

  add(other: IVector) {
    return vector(this.x + other.x, this.y + other.y);
  }

  sub(other: IVector) {
    return vector(this.x - other.x, this.y - other.y);
  }

  clamped(v1: IVector, v2?: IVector) {
    if (!v2) {
      v2 = v1;
      v1 = vector(0, 0);
    }
    if (this.x >= v1.x && this.x <= v2.x && this.y >= v1.y && this.y <= v2.y) {
      return this;
    }
    return vector(clamp(this.x, v1.x, v2.x), clamp(this.y, v1.y, v2.y));
  }

  *offsets(others: Iterable<IVector>) {
    for (const o of others) {
      yield this.add(o);
    }
  }

  rotate(r = 1, around?: IVector): Vector {
    if (around) {
      return this.sub(around).rotate(r).add(around);
    }
    switch ((r + 4) % 4) {
      case 0:
        return this;
      case 1:
        return vector(-this.y, this.x);
      case 2:
        return vector(-this.x, -this.y);
      case 3:
        return vector(this.y, -this.x);
    }
    throw new Error(`Invalid rotation amount: ${r % 4}`);
  }

  smoothRotate(angle: number, around?: IVector): Vector {
    if (around) {
      return this.sub(around).smoothRotate(angle).add(around);
    }
    return vector(
      this.x * Math.cos(angle) - this.y * Math.sin(angle),
      this.x * Math.sin(angle) + this.y * Math.cos(angle),
    );
  }

  rotations(): Vector[] {
    const bases: Vector[] = [this];
    if (this.x && this.y && Math.abs(this.x) != Math.abs(this.y)) {
      bases.push(vector(this.x, -this.y));
    }
    const rotations = [...bases];
    for (const bv of bases) {
      for (let r = 1; r < 4; r++) {
        rotations.push(bv.rotate(r));
      }
    }
    return rotations;
  }

  equals(other: IVector): boolean {
    return this.x === other.x && this.y === other.y;
  }

  unit(): Vector {
    const l2 = this.l2();
    return vector(this.x / l2, this.y / l2);
  }

  to(other: IVector) {
    return vector(other.x - this.x, other.y - this.y);
  }

  dot(other: IVector) {
    return this.x * other.x + this.y * other.y;
  }

  cross(other: IVector) {
    return this.x * other.y - this.y * other.x;
  }

  aligned(other: IVector) {
    const xr = ratio(this.x, other.x);
    const yr = ratio(this.y, other.y);
    if (xr === undefined && yr === undefined) {
      return false;
    }
    if (xr === undefined || yr === undefined) {
      return true;
    }
    return xr === yr;
  }

  mul(by: number | IVector, rounding: RoundingOption = false) {
    const { x, y } = typeof by === "number" ? { x: by, y: by } : by;
    if (rounding) {
      return vector(round(this.x * x, rounding), round(this.y * y, rounding));
    }
    return vector(this.x * x, this.y * y);
  }

  div(by: number | IVector, rounding: RoundingOption = false) {
    if (typeof by === "number") {
      return this.mul(1 / by, rounding);
    }
    return this.mul({ x: 1 / by.x, y: 1 / by.y }, rounding);
  }

  abs() {
    return vector(Math.abs(this.x), Math.abs(this.y));
  }

  min(other: IVector) {
    return vector(Math.min(this.x, other.x), Math.min(this.y, other.y));
  }

  max(other: IVector) {
    return vector(Math.max(this.x, other.x), Math.max(this.y, other.y));
  }

  floor() {
    return vector(Math.floor(this.x), Math.floor(this.y));
  }

  round() {
    return vector(Math.round(this.x), Math.round(this.y));
  }

  linf(other?: IVector) {
    if (!other) {
      return Math.max(Math.abs(this.x), Math.abs(this.y));
    }
    return Math.max(Math.abs(this.x - other.x), Math.abs(this.y - other.y));
  }

  l1(other?: IVector) {
    if (!other) {
      return this.length;
    }
    return Math.abs(this.x - other.x) + Math.abs(this.y - other.y);
  }

  l2(other?: IVector) {
    if (!other) {
      return Math.hypot(this.x, this.y);
    }
    return Math.hypot(this.x - other.x, this.y - other.y);
  }

  lerp(other: IVector, amount: number) {
    return vector(lerp(this.x, other.x, amount), lerp(this.y, other.y, amount));
  }

  angleTo(other: IVector) {
    return pmod(
      Math.atan2(other.y, other.x) - Math.atan2(this.y, this.x),
      Math.PI * 2,
    );
  }

  closerThan(other: IVector, distance: number) {
    const ax = Math.abs(this.x - other.x);
    const ay = Math.abs(this.y - other.y);
    return (
      ax < distance && ay < distance && ax * ax + ay * ay < distance * distance
    );
  }

  primaryDirection() {
    const ax = Math.abs(this.x);
    const ay = Math.abs(this.y);
    if (ax > ay) {
      return vector(Math.sign(this.x), 0);
    }
    if (ay > 0) {
      return vector(0, Math.sign(this.y));
    }
  }

  mostAligned(options: Iterable<Vector>) {
    let best: Vector | undefined;
    let maxDot = -Infinity;
    for (const o of options) {
      const d = this.dot(o) / o.l2();
      if (d > maxDot) {
        best = o;
        maxDot = d;
      } else if (d === maxDot) {
        best = undefined;
      }
    }
    return best;
  }

  mostAlignedRotation(base: Vector) {
    const rotations = base.rotations();
    const aligned = this.mostAligned(rotations);
    if (!aligned) return undefined;
    return rotations.indexOf(aligned);
  }

  perp() {
    return this.rotate(1).unit();
  }

  *iterSpace(origin: IVector = { x: 0, y: 0 }) {
    for (let x = origin.x; x < this.x + origin.x; x++) {
      for (let y = origin.y; y < this.y + origin.y; y++) {
        yield vector(x, y);
      }
    }
  }

  *cast(direction: Vector, includeSource = false) {
    if (includeSource) {
      yield this;
    }
    for (let i = 1; ; i++) {
      yield this.add(direction.mul(i));
    }
  }

  wrapped(size: IVector, wrapping: WrappingOptions) {
    if (this.within(size)) return this;
    let { x, y } = this;
    if (x < 0 || x >= size.x) {
      if (!wrapping.x) return;
      x = pmod(x, size.x);
      if (wrapping.x === "mobius") {
        y = size.y - y - 1;
      }
    }
    if (y < 0 || y >= size.y) {
      if (!wrapping.y) return;
      y = pmod(y, size.y);
      if (wrapping.y === "mobius") {
        x = size.x - x - 1;
      }
    }
    return vector(x, y);
  }

  wrappedSub(
    other: Vector,
    { size, wrapping }: { size: Vector; wrapping: WrappingOptions },
  ) {
    const base = this.sub(other);
    if (base.l1() === 1) return base;
    const bestOther = minBy(
      refine(diaground, (d) => {
        const wd = d.mul(size);
        const wo = other.add(wd).wrapped(size, wrapping);
        return wo && this.sub(wo.add(wd));
      }),
      (d) => d.l1(),
    );
    if (bestOther && bestOther.score < base.l1()) return bestOther.item;
    return base;
  }
}

const vectorCache = new Map<number, Map<number, Vector>>();
export const vector = (x: number, y: number) => {
  const existing = vectorCache.get(x)?.get(y);
  if (existing) {
    return existing;
  }
  const nv = new Vector(x, y);
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  if (ax % 1 || ay % 1 || ax > 100 || ay > 100) {
    return nv;
  }
  const col = vectorCache.get(x);
  if (col) {
    col.set(y, nv);
  } else {
    vectorCache.set(x, new Map([[y, nv]]));
  }
  return nv;
};

export const toSV = (v: IVector) => ({ x: v.x, y: v.y });
export const fromSV = (v: SVector) => vector(v.x, v.y);

export const unhashed = new CacheMap((key: string) => {
  const numbers = key.split(",").map((s) => parseFloat(s));
  return vector(numbers[0], numbers[1]);
});

export const around: readonly Vector[] = vector(1, 0).rotations();
export const diagonals: readonly Vector[] = vector(1, 1).rotations();
export const diaground: readonly Vector[] = around.concat(diagonals);
