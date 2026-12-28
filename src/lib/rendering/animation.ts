import type { IVector } from "$lib/helpers/vectors";
import type { Loadable } from "./resources";
import type { Texture, SpriteSheetJson } from "pixi.js";

import { Assets, Spritesheet, AnimatedSprite, Sprite } from "pixi.js";

import { vector } from "$lib/helpers/vectors";

const getFrames = (dimensions: IVector, imageSize: IVector) => {
  const frames: SpriteSheetJson["frames"] = {};
  const totalSize = vector(imageSize.x, imageSize.y).div(dimensions, true);
  for (const v of totalSize.iterSpace()) {
    const { x, y } = v;
    const frame = x + y * totalSize.x;
    frames[frame] = {
      frame: {
        x: x * dimensions.x,
        y: y * dimensions.y,
        w: dimensions.x,
        h: dimensions.y,
      },
    };
  }
  return { frames, totalFrames: totalSize.x * totalSize.y };
};

export class AnimatedImage implements Loadable {
  private textures?: Texture[];

  constructor(
    private src: string,
    public readonly dimensions: IVector = vector(16, 16),
  ) {}

  async load(): Promise<void> {
    const texture = await Assets.load<Texture>(this.src);
    texture._source.scaleMode = "nearest";
    const { frames, totalFrames } = getFrames(this.dimensions, {
      x: texture.width,
      y: texture.height,
    });
    const spriteSheet = new Spritesheet(texture, {
      frames,
      meta: {
        scale: "1",
      },
    });
    await spriteSheet.parse();
    this.textures = [];
    for (let i = 0; i < totalFrames; i++) {
      this.textures.push(spriteSheet.textures[i]);
    }
  }

  getSprite(scale = 1) {
    if (!this.textures) throw new Error("Not loaded yet!");
    const result = new AnimatedSprite(this.textures);
    if (scale !== 1) result.scale.set(scale);
    return result;
  }

  getFrameSprite(frame: number, scale = 1) {
    if (!this.textures) throw new Error("Not loaded yet!");
    const tex = this.textures.at(frame);
    if (!tex) throw new Error("Frame out of range!");
    const result = new Sprite(tex);
    if (scale !== 1) result.scale.set(scale);
    return result;
  }
}
