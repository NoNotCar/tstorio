import type { Renderable } from "$lib/helpers/rendering";
import type { Vector } from "$lib/helpers/vectors";
import type { Loadable } from "./resources";
import type { AnimatedSprite } from "pixi.js";

import { Container } from "pixi.js";

import { vector } from "$lib/helpers/vectors";

import { AnimatedImage } from "./animation";

import numbers from "./numbers.png";

export class PixelNumbers implements Loadable {
  static sprite = new AnimatedImage(numbers, vector(7, 9));

  load(): Promise<void> {
    return PixelNumbers.sprite.load();
  }

  getInstance(...args: ConstructorParameters<typeof PixelNumberInstance>) {
    // eslint-disable-next-line @typescript-eslint/no-use-before-define
    return new PixelNumberInstance(...args);
  }
}

class PixelNumberInstance implements Renderable {
  obj = new Container();
  sprites: AnimatedSprite[] = [];
  private scaledOffset: Vector;
  private value?: number;

  constructor(
    private scale: number,
    offset: Vector,
    value?: number,
  ) {
    this.scaledOffset = offset.mul(scale);
    if (value !== undefined) {
      this.setValue(value);
    }
  }

  private getNewDigit() {
    const digit = PixelNumbers.sprite.getSprite(this.scale);
    digit.anchor.set(1);
    this.sprites.push(digit);
    return digit;
  }

  setValue(newValue: number) {
    if (this.value === newValue) return;
    this.value = newValue;
    const s = Math.round(this.value).toString();
    if (s.length < this.sprites.length) {
      this.sprites.splice(s.length);
      this.obj.removeChildren(s.length);
    }
    let x = 0;
    for (const [idx, char] of [...s].reverse().entries()) {
      const digit = this.sprites.at(idx) ?? this.getNewDigit();
      digit.currentFrame = parseInt(char);
      digit.position = this.scaledOffset.sub({
        x: (x - 1) * this.scale,
        y: -this.scale,
      });
      x += char === "1" ? 2 : 4;
      this.obj.addChild(digit);
    }
  }
}
