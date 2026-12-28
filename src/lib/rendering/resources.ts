import type { IVector } from "$lib/helpers/vectors";
import type { Texture } from "pixi.js";

import { Assets, Sprite, TilingSprite } from "pixi.js";

export interface Loadable {
  load(): Promise<void>;
}

export class Resources<const R extends Record<string, Loadable>> {
  private res: R;
  private _loaded = false;

  get loaded() {
    return this._loaded;
  }

  constructor(res: R) {
    this.res = { ...res };
  }

  async load() {
    if (this._loaded) return;
    for (const l of Object.values<Loadable>(this.res)) {
      await l.load();
    }
    this._loaded = true;
  }

  get<K extends keyof R>(k: K) {
    if (!this._loaded) {
      throw new Error("Not loaded yet!");
    }
    return this.res[k];
  }

  has(k: string): k is string & keyof R {
    return k in this.res;
  }
}
type KeysOfType<T, U> = {
  [K in keyof T]: T[K] extends U ? K : never;
}[keyof T];
type UnwrapResource<R> = R extends Resources<infer U> ? U : never;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ResourceKeyOfType<R extends Resources<any>, T> = KeysOfType<
  UnwrapResource<R>,
  T
>;

export class Image implements Loadable {
  private texture?: Texture;

  constructor(private src: string) {}

  async load(): Promise<void> {
    this.texture = await Assets.load(this.src);
    this.texture!._source.scaleMode = "nearest";
  }

  getSprite(scale = 1) {
    if (!this.texture) {
      throw new Error("Not loaded yet!");
    }
    const result = new Sprite(this.texture);
    if (scale != 1) {
      result.scale.set(scale, scale);
    }
    return result;
  }

  getTilingSprite(size: IVector, scale = 1) {
    if (!this.texture) {
      throw new Error("Not loaded yet!");
    }
    const result = new TilingSprite({
      texture: this.texture,
      width: size.x,
      height: size.y,
    });
    if (scale != 1) {
      result.scale.set(scale, scale);
    }
    return result;
  }
}

export class Font implements Loadable {
  readonly name: string;

  constructor(
    private src: string,
    name?: string,
  ) {
    this.name = name ?? src.split("/").at(-1)!.split(".")[0];
  }

  async load() {
    await Assets.load({ src: this.src, data: { family: this.name } });
  }
}
