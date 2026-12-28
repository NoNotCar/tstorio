/* eslint-disable @typescript-eslint/no-use-before-define */
import { CacheMap } from "../caching";
import { lerp } from "../maths/maths";

export interface IVector3 {
  x: number;
  y: number;
  z: number;
}

export type SVector3 = {
  x: number;
  y: number;
  z: number;
};

export const hashVector3 = (x: number, y: number, z: number) =>
  `${x},${y},${z}`;

export class Vector3 implements IVector3 {
  readonly hash: string;
  readonly length: number;

  constructor(
    public readonly x: number,
    public readonly y: number,
    public readonly z: number,
  ) {
    this.hash = hashVector3(x, y, z);
    this.length = Math.abs(x) + Math.abs(y) + Math.abs(z);
  }

  within(other: IVector3) {
    return (
      this.x >= 0 &&
      this.y >= 0 &&
      this.z >= 0 &&
      this.x < other.x &&
      this.y < other.y &&
      this.z < other.z
    );
  }

  add(other: IVector3) {
    return vector3(this.x + other.x, this.y + other.y, this.z + other.z);
  }

  sub(other: IVector3) {
    return vector3(this.x - other.x, this.y - other.y, this.z - other.z);
  }

  equals(other: IVector3): boolean {
    return this.x === other.x && this.y === other.y && this.z === other.z;
  }

  unit(): Vector3 {
    const d = this.l2();
    return vector3(this.x / d, this.y / d, this.z / d);
  }

  dot(other: IVector3) {
    return this.x * other.x + this.y * other.y + this.z * other.z;
  }

  // cross(other: IVector3) {
  // 	return this.x * other.y - this.y * other.x;
  // }
  // aligned(other: IVector3) {
  // 	const xr = ratio(this.x, other.x);
  // 	const yr = ratio(this.y, other.y);
  //   const zr =
  // 	if (xr === undefined && yr === undefined) {
  // 		return false;
  // 	}
  // 	if (xr === undefined || yr === undefined) {
  // 		return true;
  // 	}
  // 	return xr === yr;
  // }
  mul(by: number | IVector3, round = false) {
    const { x, y, z } = typeof by === "number" ? { x: by, y: by, z: by } : by;
    if (round) {
      return vector3(
        Math.round(this.x * x),
        Math.round(this.y * y),
        Math.round(this.z * z),
      );
    }
    return vector3(this.x * x, this.y * y, this.z * z);
  }

  div(by: number | IVector3, round = false) {
    if (typeof by === "number") {
      return this.mul(1 / by, round);
    }
    return this.mul({ x: 1 / by.x, y: 1 / by.y, z: 1 / by.z });
  }

  abs() {
    return vector3(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z));
  }

  l2(other?: IVector3) {
    if (!other) {
      return Math.hypot(this.x, this.y, this.z);
    }
    return Math.hypot(this.x - other.x, this.y - other.y, this.z - other.z);
  }

  linf(other: IVector3) {
    return Math.max(
      Math.abs(this.x - other.x),
      Math.abs(this.y - other.y),
      Math.abs(this.z - other.z),
    );
  }

  lerp(other: IVector3, amount: number) {
    return vector3(
      lerp(this.x, other.x, amount),
      lerp(this.y, other.y, amount),
      lerp(this.z, other.z, amount),
    );
  }

  // closerThan(other: IVector3, distance: number) {
  // 	const ax = Math.abs(this.x - other.x);
  // 	const ay = Math.abs(this.y - other.y);
  // 	return ax < distance && ay < distance && ax * ax + ay * ay < distance * distance;
  // }
  // primaryDirection() {
  // 	const ax = Math.abs(this.x);
  // 	const ay = Math.abs(this.y);
  // 	if (ax > ay) {
  // 		return vector(Math.sign(this.x), 0);
  // 	} else if (ay > 0) {
  // 		return vector(0, Math.sign(this.y));
  // 	}
  // }
  *iterSpace() {
    for (let x = 0; x < this.x; x++) {
      for (let y = 0; y < this.y; y++) {
        for (let z = 0; z < this.z; z++) {
          yield vector3(x, y, z);
        }
      }
    }
  }
}

const vector3Cache = new Map<number, Map<number, Map<number, Vector3>>>();
export const vector3 = (x: number, y: number, z: number) => {
  const existing = vector3Cache.get(x)?.get(y)?.get(z);
  if (existing) {
    return existing;
  }
  const nv = new Vector3(x, y, z);
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  const az = Math.abs(z);
  if (ax % 1 || ay % 1 || az % 1 || ax > 10 || ay > 10 || az > 10) {
    return nv;
  }
  const plane = vector3Cache.get(x);
  if (plane) {
    const col = plane.get(y);
    if (col) {
      col.set(z, nv);
    } else {
      plane.set(y, new Map([[z, nv]]));
    }
  } else {
    vector3Cache.set(x, new Map([[y, new Map([[z, nv]])]]));
  }
  return nv;
};

export const toSV3 = (v: IVector3): SVector3 => ({ x: v.x, y: v.y, z: v.z });
export const fromSV3 = (v: SVector3) => vector3(v.x, v.y, v.z);

export const unhashed3 = new CacheMap((key: string) => {
  const numbers = key.split(",").map((s) => parseInt(s));
  return vector3(numbers[0], numbers[1], numbers[2]);
});
