import type { InfRGrid } from "$lib/helpers/rendering";
import type { Renderable, RGrid } from "$lib/helpers/rendering";
import type { Vector } from "$lib/helpers/vectors";
import type { IAnimation } from "./animation";
import type { Container } from "pixi.js";

import { circleLerp } from "$lib/helpers/maths/maths";
import { vector } from "$lib/helpers/vectors";

import { withCallback } from "./animation";

export const enum TRANSITION {
  LINEAR,
  QUAD_IN,
  QUAD_OUT,
  SINE,
}

const convert = (n: number, t: TRANSITION) => {
  switch (t) {
    case TRANSITION.LINEAR:
      return n;
    case TRANSITION.QUAD_IN:
      return n * n;
    case TRANSITION.QUAD_OUT:
      return 1 - (1 - n) * (1 - n);
    case TRANSITION.SINE:
      return 0.5 - 0.5 * Math.cos(n * Math.PI);
  }
};
export class MoveAnimation implements IAnimation {
  private origin: Vector | undefined;
  private trans: TRANSITION;
  private t = 0;

  constructor(
    private toMove: Container,
    private time: number,
    private end: Vector,
    config?: {
      origin?: Vector;
      transition?: TRANSITION;
    },
  ) {
    this.origin = config?.origin;
    this.trans = config?.transition ?? TRANSITION.LINEAR;
  }

  animate(delta: number): boolean | undefined {
    this.t += delta / this.time;
    if (this.t >= 1) {
      this.toMove.position = this.end;
      return true;
    }
    const c = convert(this.t, this.trans);
    this.origin ??= vector(this.toMove.position.x, this.toMove.position.y);
    this.toMove.position = this.origin.mul(1 - c).add(this.end.mul(c));
  }
}

export const gridAnimation = <R extends Renderable>(
  grid: RGrid<R> | InfRGrid<R>,
  start: Vector,
  end: Vector,
  time: number,
  config?: ConstructorParameters<typeof MoveAnimation>[3],
) => {
  const obj = grid.get(start);
  if (!obj) throw new Error("Nothing to move!");
  return withCallback(
    new MoveAnimation(obj.obj, time, grid.toRenderPos(end), config),
    () => grid.move(start, end),
  );
};

export class Rotate implements IAnimation {
  private origin: number;
  private trans: TRANSITION;
  private t = 0;

  constructor(
    private toMove: Container,
    private time: number,
    private end: number,
    config?: {
      origin?: number;
      transition?: TRANSITION;
    },
  ) {
    this.origin = config?.origin ?? toMove.rotation;
    this.trans = config?.transition ?? TRANSITION.LINEAR;
  }

  animate(delta: number): boolean | undefined {
    this.t += delta / this.time;
    if (this.t >= 1) {
      this.toMove.rotation = this.end;
      return true;
    }
    const c = convert(this.t, this.trans);
    this.toMove.rotation = circleLerp(this.origin, this.end, c);
  }
}

export class InfiniteSpin implements IAnimation {
  rotation: number;

  constructor(
    private toMove: Container,
    private speed: number,
    config?: {
      origin?: number;
    },
  ) {
    this.rotation = config?.origin ?? toMove.rotation;
  }

  animate(delta: number) {
    this.rotation += delta * this.speed;
    this.rotation %= Math.PI * 2;
    this.toMove.rotation = this.rotation;
    return false;
  }
}
