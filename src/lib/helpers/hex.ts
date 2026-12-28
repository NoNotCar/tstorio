import type { Vector } from "./vectors";
import type { IVector } from "./vectors";

import { roundAndRemainder } from "./maths/maths";
import { vector } from "./vectors";

export const hexAround = [
  vector(1, 0),
  vector(1, 1),
  vector(0, 1),
  vector(-1, 0),
  vector(-1, -1),
  vector(0, -1),
];

export const primaryDirection = (v: IVector) => {
  let { x, y } = v;
  let d = Math.max(x, y);
  if (d < 0) {
    x -= d;
    y -= d;
  } else {
    d = Math.min(x, y);
    if (d > 0) {
      x -= d;
      y -= d;
    } else {
      d = 0;
    }
  }
  const ax = Math.abs(x),
    ay = Math.abs(y),
    ad = Math.abs(d);
  if (ax > ay && ax > ad) {
    return vector(Math.sign(x), 0);
  }
  if (ay > ax && ay > ad) {
    return vector(0, Math.sign(y));
  }
  if (ad > ax && ad > ay) {
    const sign = Math.sign(d);
    return vector(sign, sign);
  }
};

const baseRotate = (v: IVector, d: -1 | 1 = 1) => {
  const { x, y } = v;
  if (d === 1) {
    return vector(y, y - x);
  }
  return vector(x - y, x);
};

export const hexRotate = (v: IVector, n = 1) => {
  let result: Vector | undefined = undefined;
  for (let a = Math.abs(n); a > 0; a--) {
    result = baseRotate(result ?? v, n > 0 ? 1 : -1);
  }
  return result ?? vector(v.x, v.y);
};

export const hexLength = (v: IVector) => {
  if (v.x > 0 && v.y > 0) {
    return Math.max(v.x, v.y);
  }
  if (v.x < 0 && v.y < 0) {
    return -Math.min(v.x, v.y);
  }
  return Math.abs(v.x) + Math.abs(v.y);
};

export type HexBasis = { xv: Vector; yv: Vector };
const trueBasis: HexBasis = {
  xv: vector(1, 0),
  yv: vector(-0.5, Math.sqrt(3) / 2),
};

export const toGridPos = (rpos: Vector, basis: HexBasis): Vector => {
  if (basis.xv.y) {
    if (!basis.yv.x) {
      // spin the wheel
      const r = rpos.rotate(1);
      const gr = toGridPos(r, {
        xv: basis.yv.rotate(1),
        yv: basis.xv.rotate(1),
      });
      return vector(gr.y, gr.x);
    }
    throw new Error("basis x axis must not have y component");
  }
  // find y-displacement
  const dy = rpos.y / basis.yv.y;
  rpos = rpos.sub(basis.yv.mul(dy));
  const dx = rpos.x / basis.xv.x;
  let { rounded: rdx, remainder: remdx } = roundAndRemainder(dx);
  let { rounded: rdy, remainder: remdy } = roundAndRemainder(dy);
  const tx = remdx + remdy * trueBasis.yv.x;
  if (tx > 0.5) {
    rdx++;
    remdx--;
  } else if (tx < -0.5) {
    rdx--;
    remdx++;
  }
  const ty = remdy - remdx * 0.5;
  if (ty > 0.5) {
    rdy++;
    remdy--;
  } else if (ty < -0.5) {
    rdy--;
    remdy++;
  }
  const tz = (remdx + remdy) * 0.5;
  if (tz > 0.5) {
    rdy++;
    rdx++;
  } else if (tz < -0.5) {
    rdx--;
    rdy--;
  }
  return vector(rdx, rdy);
};

export const fromGridPos = (gpos: Vector, basis: HexBasis) =>
  basis.xv.mul(gpos.x).add(basis.yv.mul(gpos.y));
