import type { Renderable } from "$lib/helpers/rendering";
import type { Vector } from "$lib/helpers/vectors";
import type { IAnimation } from "./animation";

import { globalRNG } from "$lib/helpers/random";
import { fromSV, vector } from "$lib/helpers/vectors";

export const enum POP_TRANSITION {
  POP_OUT,
  QUAD_OUT,
}

const convert = (n: number, t: POP_TRANSITION) => {
  switch (t) {
    case POP_TRANSITION.POP_OUT:
      return 1 + n - 2 * n * n;
    case POP_TRANSITION.QUAD_OUT:
      return 1 - n * n;
  }
};
export class Pop implements IAnimation {
  private t = 0;
  private basePos: Vector;
  private spin?: number;

  constructor(
    private toPop: Renderable,
    private baseScale: number | Vector,
    private options?: {
      time?: number;
      onComplete?: () => void;
      transition?: POP_TRANSITION;
      inverted?: boolean;
      offset?: Vector;
      spin?: number;
    },
  ) {
    if (options?.inverted) {
      this.baseScale = vector(toPop.obj.scale.x, toPop.obj.scale.y);
      toPop.obj.scale.set(0);
    }
    if (typeof baseScale === "number" && toPop.obj.scale.x < 0) {
      this.baseScale = vector(-baseScale, baseScale);
    }
    this.basePos = fromSV(toPop.obj.position);
    if (options?.spin) {
      this.spin = globalRNG.randfloat(-options.spin, options.spin);
    }
  }

  get speed() {
    return 1 / (this.options?.time ?? 0.2);
  }

  animate(delta: number) {
    this.t += delta * this.speed;
    const ct = Math.min(1, this.t);
    const s = Math.max(
      0,
      convert(
        this.options?.inverted ? 1 - ct : ct,
        this.options?.transition ?? POP_TRANSITION.POP_OUT,
      ),
    );
    if (typeof this.baseScale === "number") {
      this.toPop.obj.scale.set(this.baseScale * s);
      if (this.options?.offset) {
        const opos = this.basePos.add(this.options.offset.mul(1 - s));
        this.toPop.obj.position.set(opos.x, opos.y);
      }
    } else {
      this.toPop.obj.scale.set(this.baseScale.x * s, this.baseScale.y * s);
    }
    if (this.spin) {
      this.toPop.obj.rotation = s * this.spin;
    }
    if (this.t > 1) {
      this.options?.onComplete?.();
      return true;
    }
  }
}
