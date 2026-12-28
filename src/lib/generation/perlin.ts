import type { RNG } from "$lib/helpers/random";
import type { Vector } from "$lib/helpers/vectors";

import { createNoise2D } from "simplex-noise";

export class PerlinNoise {
  noise: ReturnType<typeof createNoise2D>;

  constructor(
    public readonly scale = 1,
    { rng }: RNG,
  ) {
    this.noise = createNoise2D(rng);
  }

  get(pos: Vector) {
    const { x, y } = this.scale === 1 ? pos : pos.mul(this.scale);
    return this.noise(x, y);
  }
}
