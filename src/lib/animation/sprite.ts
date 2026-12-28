import type { IAnimation } from "./animation";
import type { AnimatedSprite } from "pixi.js";

export class SpriteAnimation implements IAnimation {
  private t = 0;
  private tf: number;

  constructor(
    private sprite: AnimatedSprite,
    private fps = 30,
  ) {
    this.tf = sprite.totalFrames;
  }

  animate(delta: number) {
    this.t += delta;
    const f = Math.floor(this.t * this.fps);
    if (f >= this.tf) {
      this.sprite.currentFrame = this.tf - 1;
      return true;
    }
    this.sprite.currentFrame = f;
  }
}
