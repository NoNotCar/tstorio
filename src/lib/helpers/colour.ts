import type { ColorSource } from "pixi.js";

import { Color } from "pixi.js";

export const colourLerp = (
  c1: ColorSource,
  c2: ColorSource,
  amount: number,
): Color => {
  const t = Math.max(0, Math.min(1, amount));

  const a = new Color(c1).toArray(); // [r, g, b, a]
  const b = new Color(c2).toArray();

  return new Color([
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
    a[3] + (b[3] - a[3]) * t,
  ]);
};

export const darker = (c: ColorSource, amount: number): Color =>
  colourLerp(c, "black", amount);
