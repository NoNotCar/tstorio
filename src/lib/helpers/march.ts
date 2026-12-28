import type { Vector } from "./vectors";

export type Trajectory = Vector[];

export interface DistanceShape {
  signedDistance(point: Vector): number;
}

export class CircleCluster implements DistanceShape {
  private centres: Vector[];

  constructor(
    centres: Iterable<Vector>,
    public readonly radius: number,
  ) {
    this.centres = [...centres];
  }

  signedDistance(point: Vector): number {
    let min = Infinity;
    for (const c of this.centres) {
      min = Math.min(min, point.l2(c) - this.radius);
    }
    return min;
  }
}

export interface Reflector {
  reflect(
    lastPos: Vector,
    pos: Vector,
    d: Vector,
  ):
    | { reflected: { pos: Vector; d: Vector }; reflectionPoint: Vector }
    | undefined;
}

type MarchResult = {
  pos: Vector;
  collided: boolean;
  newDirection: Vector;
  trajectory: Trajectory;
};
export const circleMarch = (march: {
  origin: Vector;
  direction: Vector;
  maxStep: number;
  minStep: number;
  radius: number;
  colliders: readonly DistanceShape[];
  reflectors?: Reflector[];
}): MarchResult => {
  const trajectory = [march.origin];
  let d = march.direction.div(march.direction.l2());
  let currentPos = march.origin;
  for (let step = 0; ;) {
    const lastStep = step;
    let minDist = Infinity;
    for (const c of march.colliders) {
      minDist = Math.min(minDist, c.signedDistance(currentPos));
    }
    if (minDist <= march.radius) {
      trajectory.push(currentPos);
      return { pos: currentPos, collided: true, newDirection: d, trajectory };
    }
    minDist = Math.min(minDist, march.maxStep - step);
    step += Math.max(march.minStep, minDist - march.radius);

    if (step > march.maxStep) {
      step = march.maxStep;
    }
    const lastPos = currentPos;
    currentPos = currentPos.add(d.mul(step - lastStep));
    for (const r of march.reflectors ?? []) {
      const bounce = r.reflect(lastPos, currentPos, d);
      if (bounce) {
        trajectory.push(bounce.reflectionPoint);
        currentPos = bounce.reflected.pos;
        d = bounce.reflected.d;
      }
    }
    if (step === march.maxStep) {
      trajectory.push(currentPos);
      return { pos: currentPos, collided: false, newDirection: d, trajectory };
    }
  }
};
