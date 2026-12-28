import type { Vector } from "../vectors";

import { vector } from "../vectors";

export interface IAxisRect {
  readonly topLeft: Vector;
  readonly size: Vector;
}
export class AxisRect {
  private _br?: Vector;

  constructor(
    public readonly topLeft: Vector,
    public readonly size: Vector,
  ) {}

  get bottomRight() {
    this._br ??= this.topLeft.add(this.size);
    return this._br;
  }

  get bottomLeft() {
    return vector(this.topLeft.x, this.bottomRight.y);
  }

  get topRight() {
    return vector(this.bottomRight.x, this.topLeft.y);
  }

  isPointInside(point: Vector): boolean {
    return (
      point.x > this.topLeft.x &&
      point.y > this.topLeft.y &&
      point.x < this.bottomRight.x &&
      point.y < this.bottomRight.y
    );
  }
}
