import type { GridBounds } from "$lib/helpers/grid";
import type { RNG } from "$lib/helpers/random";

import { BoundedGrid } from "$lib/helpers/grid";
import { around, diaground } from "$lib/helpers/vectors";

export type LifeRules = {
  born: number[];
  survive: number[];
  edge?: "alive"; // defaults to dead
  ortho?: true;
};

export const simulateLifeStep = (
  state: BoundedGrid<boolean>,
  rules: LifeRules,
) => {
  state.fill((pos, prev) => {
    let neighbours = 0;
    for (const d of rules.ortho ? around : diaground) {
      const tpos = pos.add(d);
      if (rules.edge === "alive" && !state.inside(tpos)) {
        neighbours++;
      } else if (state.get(tpos)) {
        neighbours++;
      }
    }
    if (prev) {
      return rules.survive.includes(neighbours);
    }
    return rules.born.includes(neighbours);
  });
};

export const generateLifeSoup = (options: {
  rules: LifeRules;
  size: GridBounds;
  iterations: number;
  rng: RNG;
  density: number;
}) => {
  const state = new BoundedGrid<boolean>(options.size);
  state.fill(() => options.rng.chance(options.density));
  for (let i = 0; i < options.iterations; i++) {
    simulateLifeStep(state, options.rules);
  }
  return state;
};
