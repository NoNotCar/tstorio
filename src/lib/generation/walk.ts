import type { RNG } from "$lib/helpers/random";
import type { Vector, WrappingOptions } from "$lib/helpers/vectors";

import { VectorSet } from "$lib/helpers/grid";
import { refine } from "$lib/helpers/null";
import { Distribution } from "$lib/helpers/random";
import { around } from "$lib/helpers/vectors";

type RandomWalkOptions = {
  start: Vector;
  maxLength?: number;
  directions?: readonly Vector[];
  blocked?: (pos: Vector) => boolean;
  wrapping?: { size: Vector; wrap: WrappingOptions };
  rng: RNG;
  straightBias?: number;
};

export function* randomWalk({
  start,
  maxLength,
  directions,
  blocked,
  wrapping,
  rng,
  straightBias,
}: RandomWalkOptions) {
  maxLength ??= Infinity;
  directions ??= around;
  const visited = new VectorSet();
  const actualBlocked = (pos: Vector) => !!(blocked?.(pos) || visited.has(pos));
  let cpos = start;
  let lastD: Vector | undefined;
  for (let l = 0; l < maxLength; l++) {
    yield cpos;
    visited.add(cpos);
    const nextPos = new Distribution(
      refine(directions, (d) => {
        let tpos: Vector | undefined = cpos.add(d);
        if (wrapping) {
          tpos = tpos.wrapped(wrapping.size, wrapping.wrap);
        }
        if (!tpos || actualBlocked(tpos)) return undefined;
        return [
          { tpos, d },
          straightBias && lastD?.equals(d) ? straightBias : 1,
        ] as const;
      }),
    );
    if (nextPos.total === 0) {
      break;
    }
    const next = rng.biasedChoice(nextPos);
    lastD = next.d;
    cpos = next.tpos;
  }
}
