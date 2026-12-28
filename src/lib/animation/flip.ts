import type { Vector } from "$lib/helpers/vectors";
import type { IAnimation } from "./animation";
import type { Sprite } from "pixi.js";

import { vector } from "$lib/helpers/vectors";

export class Flip implements IAnimation {
  private t = 0;

  constructor(
    private toFlip: Sprite,
    private toFlipTo: Sprite,
    private baseScale: number | Vector,
    private options?: {
      time?: number;
      onComplete?: () => void;
    },
  ) {
    if (typeof baseScale === "number" && toFlip.scale.x < 0) {
      this.baseScale = vector(-baseScale, baseScale);
    }
  }

  get speed() {
    return 1 / (this.options?.time ?? 0.2);
  }

  animate(delta: number) {
    const oldT = this.t;
    this.t += delta * this.speed;
    if (oldT < 0.5 && this.t >= 0.5) {
      this.toFlip.visible = false;
      this.toFlipTo.visible = true;
    }
    const ct = Math.min(1, this.t);
    const f = Math.cos(ct * Math.PI);
    const toScale = f < 0 ? this.toFlipTo : this.toFlip;
    const af = Math.abs(f);
    if (typeof this.baseScale === "number") {
      toScale.scale.set(this.baseScale * af, this.baseScale);
    } else {
      toScale.scale.set(this.baseScale.x * af, this.baseScale.y);
    }
    if (this.t > 1) {
      this.options?.onComplete?.();
      return true;
    }
  }
}
