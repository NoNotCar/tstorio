import type { DistanceShape } from "./march";

import { circleMarch } from "./march";
import { vector } from "./vectors";

const zeroWall: DistanceShape = {
  signedDistance(point) {
    return point.x;
  },
};

describe("circle march", () => {
  it("collides with wall", () => {
    const result = circleMarch({
      origin: vector(12, 0),
      direction: vector(-1, 0),
      radius: 8,
      maxStep: 100,
      minStep: 0,
      colliders: [zeroWall],
    });

    expect(result.collided).toBe(true);
    expect(result.newDirection).toBe(vector(-1, 0));
    expect(result.pos.x).toBe(8);
    expect(result.pos.y).toBe(0);
  });
});
