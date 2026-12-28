import type { IVector, Vector } from "$lib/helpers/vectors";
import type { IAnimation } from "./animation";
import type { Container } from "pixi.js";

import { globalRNG } from "$lib/helpers/random";
import { vector } from "$lib/helpers/vectors";
export class VibrationAnimation implements IAnimation {
  private t = 0;
  private origin: Vector;

  constructor(
    private toVibrate: Container,
    private time: number,
    private maxOff: IVector,
    origin?: Vector,
  ) {
    this.origin = origin ?? vector(toVibrate.position.x, toVibrate.position.y);
  }

  animate(delta: number): boolean | undefined {
    this.t += delta;
    if (this.t >= this.time) {
      this.toVibrate.position = this.origin;
      return true;
    }
    this.toVibrate.position = this.origin.add({
      x: globalRNG.randfloat(-this.maxOff.x, this.maxOff.x),
      y: globalRNG.randfloat(-this.maxOff.y, this.maxOff.y),
    });
  }
}
