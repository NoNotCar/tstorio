import type { IVector, Vector } from "$lib/helpers/vectors";
import type { Loadable } from "./resources";
import type { ColorSource, Texture } from "pixi.js";
import type { SpriteSheetJson } from "pixi.js";

import { Spritesheet, Container, Sprite, Assets } from "pixi.js";

import { Grid } from "$lib/helpers/grid";
import { diaground, vector } from "$lib/helpers/vectors";

const regions = [
  ["tl", vector(-1, -1)],
  ["tr", vector(1, -1)],
  ["bl", vector(-1, 1)],
  ["br", vector(1, 1)],
] as const;

const clampedPos = (pos: Vector) =>
  vector(Math.max(pos.x, 0), Math.max(pos.y, 0));
type UTOptions = {
  bleed?: boolean;
  noFull?: boolean;
  size?: number;
  offset?: IVector;
};
const getFrames = (sz: number, options?: UTOptions) => {
  const frames: SpriteSheetJson["frames"] = {};
  const b = options?.bleed ? 1 : 0;
  const hsz = sz / 2;
  const hsbz = hsz + b;
  for (let i = 0; i < (options?.noFull ? 4 : 5); i++) {
    for (const [r, pos] of regions) {
      const { x, y } = clampedPos(pos);
      const start = vector(i * hsbz * 2 + x * hsbz, y * hsbz);
      frames[`${r}${i}`] = {
        frame: {
          x: start.x + b * (1 - x),
          y: start.y + b * (1 - y),
          w: hsz,
          h: hsz,
        },
      };
    }
  }
  return frames;
};

export class UltraTileInstance {
  readonly container: Container;
  grid = new Grid<boolean>();
  tint?: ColorSource;

  constructor(
    private ut: UltraTile,
    scale: number,
  ) {
    this.container = new Container();
    if (scale != 1) {
      this.container.scale = { x: scale, y: scale };
    }
  }

  regenerate<T>(
    grid: Grid<T>,
    pos: Vector,
    occupied?: (target: T, direction: Vector) => boolean,
  ) {
    for (const d of diaground) {
      const tpos = d.add(pos);
      let m: boolean;
      if (occupied) {
        const obj = grid.get(tpos);
        m = !!obj && occupied(obj, d);
      } else {
        m = grid.has(tpos);
      }
      this.grid.set(d, m);
    }
    this.update();
  }

  update() {
    if (!this.ut.spriteSheet) {
      throw new Error("NOT INITIALISED");
    }
    this.container.removeChildren();
    for (const [r, d] of regions) {
      let frame = 0;
      if (this.grid.get(vector(d.x, 0))) {
        frame += 1;
      }
      if (this.grid.get(vector(0, d.y))) {
        frame += 2;
      }
      if (!this.ut.options?.noFull && frame === 3 && this.grid.get(d)) {
        frame += 1;
      }
      const sprite = new Sprite(this.ut.spriteSheet.textures[`${r}${frame}`]);
      if (this.tint) {
        sprite.tint = this.tint;
      }
      let tpos = clampedPos(d).mul(this.ut.size / 2);
      if (this.ut.options?.offset) {
        tpos = tpos.add(this.ut.options.offset);
      }
      sprite.position.set(tpos.x, tpos.y);
      this.container.addChild(sprite);
    }
  }

  disconnect(fn?: (pos: Vector) => boolean) {
    if (!fn) {
      this.regenerateConnected([]);
      return;
    }
    for (const d of diaground) {
      if (fn(d)) {
        this.grid.set(d, false);
      }
    }
    this.update();
  }

  isConnected(direction: Vector) {
    return !!this.grid.get(direction);
  }

  regenerateConnected(connected: Iterable<Vector>) {
    this.grid = new Grid<boolean>();
    for (const v of connected) {
      this.grid.set(v, true);
    }
    this.update();
  }
}

export class UltraTile implements Loadable {
  spriteSheet?: Spritesheet;

  constructor(
    private src: string,
    public readonly options?: UTOptions,
  ) {}

  get size() {
    return this.options?.size ?? 16;
  }

  async load() {
    const texture = await Assets.load<Texture>(this.src);
    texture._source.scaleMode = "nearest";
    this.spriteSheet = new Spritesheet(texture, {
      frames: getFrames(this.size, this.options),
      meta: {
        scale: "1",
      },
    });
    await this.spriteSheet.parse();
  }

  getInstance(scale = 1) {
    return new UltraTileInstance(this, scale);
  }
}
