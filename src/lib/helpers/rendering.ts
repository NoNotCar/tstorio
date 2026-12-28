import type { AnimatedImage } from "$lib/rendering/animation";
import type { IVector } from "./vectors";
import type { Vector } from "./vectors";
import type { Sprite } from "pixi.js";

import { Container } from "pixi.js";

import { BoundedGrid, Grid } from "./grid";
import { CircleCluster } from "./march";
import { vector } from "./vectors";

export interface Renderable {
  obj: Container;
}

type GridSizeConfig =
  number | { x: number; y: number } | { xv: Vector; yv: Vector };

export const toRenderPos = (
  pos: Vector,
  gridConfig: GridSizeConfig,
  centered = false,
) => {
  if (centered) {
    pos = pos.add({ x: 0.5, y: 0.5 });
  }
  if (typeof gridConfig === "number") {
    return pos.mul(gridConfig);
  }
  if ("x" in gridConfig) {
    return vector(pos.x * gridConfig.x, pos.y * gridConfig.y);
  }
  return gridConfig.xv.mul(pos.x).add(gridConfig.yv.mul(pos.y));
};

export class RGrid<R extends Renderable = Renderable> extends BoundedGrid<R> {
  constructor(
    public readonly container: Container,
    bounds: ConstructorParameters<typeof BoundedGrid<R>>[0],
    public readonly gridSize: number,
    public readonly centered = false,
  ) {
    super(bounds);
  }

  override set(pos: Vector, t: R): void {
    const occupant = this.get(pos);
    if (occupant) {
      this.container.removeChild(occupant.obj);
    }
    super.set(pos, t);
    t.obj.position = this.toRenderPos(pos);
    this.container.addChild(t.obj);
  }

  override move(from: Vector, to: Vector): void {
    const occupant = this.get(from);
    if (occupant) {
      occupant.obj.position = this.toRenderPos(to);
    }
    super.move(from, to);
  }

  override swap(p1: Vector, p2: Vector): void {
    const t1 = this.get(p1);
    const t2 = this.get(p2);
    if (t1 && t2) {
      super.set(p1, t2);
      super.set(p2, t1);
      t1.obj.position = this.toRenderPos(p2);
      t2.obj.position = this.toRenderPos(p1);
    } else if (t1) {
      this.move(p1, p2);
    } else if (t2) {
      this.move(p2, p1);
    }
  }

  override del(pos: Vector): void {
    const occupant = this.get(pos);
    if (occupant) {
      this.container.removeChild(occupant.obj);
    }
    super.del(pos);
  }

  realignAll(rotate = false) {
    for (const { pos, item } of this) {
      item.obj.position = this.toRenderPos(pos);
      if (rotate) {
        item.obj.rotation = 0;
      }
    }
  }

  toRenderPos(pos: Vector) {
    return toRenderPos(pos, this.gridSize, this.centered);
  }
}

export class InfRGrid<R extends Renderable> extends Grid<R> {
  constructor(
    private container: Container,
    private gridConfig: GridSizeConfig,
    private options?: { zIndex?: number },
  ) {
    super();
  }

  toRenderPos(pos: Vector) {
    return toRenderPos(pos, this.gridConfig);
  }

  toCluster(radius: number, options?: { offset?: IVector }) {
    return new CircleCluster(
      [...this].map(({ pos }) => {
        const base = this.toRenderPos(pos);
        if (options?.offset) {
          return base.add(options.offset);
        }
        return base;
      }),
      radius,
    );
  }

  override set(pos: Vector, t: R): void {
    const occupant = this.get(pos);
    if (occupant) {
      this.container.removeChild(occupant.obj);
    }
    super.set(pos, t);
    t.obj.position = this.toRenderPos(pos);
    if (!t.obj.zIndex && this.options?.zIndex) {
      t.obj.zIndex = this.options.zIndex;
    }
    this.container.addChild(t.obj);
  }

  override move(from: Vector, to: Vector): void {
    const occupant = this.get(from);
    if (occupant) {
      occupant.obj.position = this.toRenderPos(to);
    }
    super.move(from, to);
  }

  override swap(p1: Vector, p2: Vector): void {
    const t1 = this.get(p1);
    const t2 = this.get(p2);
    if (t1 && t2) {
      super.set(p1, t2);
      super.set(p2, t1);
      t1.obj.position = this.toRenderPos(p2);
      t2.obj.position = this.toRenderPos(p1);
    } else if (t1) {
      this.move(p1, p2);
    } else if (t2) {
      this.move(p2, p1);
    }
  }

  override del(pos: Vector): void {
    const occupant = this.get(pos);
    if (occupant) {
      this.container.removeChild(occupant.obj);
    }
    super.del(pos);
  }

  set visible(newValue: boolean) {
    for (const {
      item: { obj },
    } of this) {
      obj.visible = newValue;
    }
  }
}

export class MultiRenderable<
  R extends Renderable = Renderable,
> implements Renderable {
  obj: Container;
  private objs: R[];

  constructor(objs: Iterable<R>) {
    this.objs = [...objs];
    this.obj = new Container();
    for (const o of this.objs) {
      this.obj.addChild(o.obj);
    }
  }

  add(r: R) {
    this.objs.push(r);
    this.obj.addChild(r.obj);
  }
}

const toRotation = (v: Vector) => {
  if (v.x > 0) return 0;
  if (v.x < 0) return 2;
  if (v.y > 0) return 1;
  if (v.y < 0) return 3;
  throw new Error("Zero vector has no rotation");
};
export const getSnakeSprite = ({
  td,
  hd,
  sr,
  scale,
}: {
  td?: Vector;
  hd?: Vector;
  sr: AnimatedImage;
  scale: number;
}) => {
  if (!hd && !td) {
    throw new Error("Empty segment");
  }
  let obj: Sprite;
  let r: number;
  if (!td) {
    obj = sr.getFrameSprite(0, scale);
    r = 2 + toRotation(hd!);
  } else if (!hd) {
    obj = sr.getFrameSprite(3, scale);
    r = toRotation(td!);
  } else if (hd.aligned(td)) {
    obj = sr.getFrameSprite(1, scale);
    r = toRotation(hd);
  } else {
    obj = sr.getFrameSprite(2, scale);
    const x = hd.x ? hd.x : td.x;
    const y = hd.y ? hd.y : td.y;
    if (x > 0) {
      r = y > 0 ? 0 : 3;
    } else {
      r = y > 0 ? 1 : 2;
    }
  }
  obj.rotation = (Math.PI * r) / 2;
  return obj;
};
