import type { IVector } from "$lib/helpers/vectors";
import type { Loadable } from "./resources";
import type { Texture } from "pixi.js";

import { Assets, Sprite, TilingSprite } from "pixi.js";

export class SVGImage implements Loadable {
  private texture?: Texture;

  private get baseScale() {
    return this.options?.baseScale ?? 2;
  }

  private get maxScale() {
    return this.options?.maxScale ?? 4;
  }

  constructor(
    private src: string,
    private options?: { baseScale?: number; maxScale?: number },
  ) {}

  async load(): Promise<void> {
    this.texture = await Assets.load({
      src: this.src,
      data: {
        resolution: this.maxScale / this.baseScale,
      },
    });
  }

  getSprite(scale = 1) {
    if (!this.texture) {
      throw new Error("Not loaded yet!");
    }
    const result = new Sprite(this.texture);
    if (scale != this.baseScale) {
      result.scale.set(scale / this.baseScale);
    }
    return result;
  }

  getTilingSprite(size: IVector, scale = 1) {
    if (!this.texture) {
      throw new Error("Not loaded yet!");
    }
    const sf = scale / this.baseScale;
    const result = new TilingSprite({
      texture: this.texture,
      width: size.x / sf,
      height: size.y / sf,
    });
    if (scale != this.baseScale) {
      result.scale.set(sf);
    }
    return result;
  }
}
