import type { IVector, Vector } from "./vectors";

import { clamp } from "./maths/maths";

export const handlePanCam = (
  { pos, delta, scale }: { pos: Vector; delta: Vector; scale: number },
  container: { scale: number; position: IVector },
  options?: { minScale?: number; maxScale?: number },
): { scale: number; delta: Vector } => {
  let extra: Vector | undefined;
  let newScale = container.scale;
  if (scale !== 1) {
    const apos = pos.sub(delta.div(2));
    const d = apos.sub(container.position);
    newScale = clamp(
      container.scale * scale,
      options?.minScale ?? 0,
      options?.maxScale ?? Infinity,
    );
    extra = d.mul((container.scale - newScale) / container.scale);
  }
  if (extra) {
    delta = delta.add(extra);
  }
  return { scale: newScale, delta };
};
