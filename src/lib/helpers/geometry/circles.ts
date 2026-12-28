import type { Vector } from "../vectors";
import type { Line } from "./lines";
import type { Polygon } from "./polygons";
import type { AxisRect } from "./rect";
import type { IShape, ShapeRelation } from "./shapes";

export class Circle implements IShape {
  constructor(
    public readonly position: Vector,
    public readonly radius: number,
  ) {}

  isPointInside(point: Vector): boolean {
    return point.l2(this.position) < this.radius;
  }

  intersectsLine([a, b]: Line): boolean {
    const v = b.sub(a);
    const t = this.position.sub(a).dot(v) / v.dot(v);
    let closest: Vector;
    if (t < 0) {
      closest = a;
    } else if (t > 1) {
      closest = b;
    } else {
      closest = a.add(v.mul(t));
    }
    return closest.l2(this.position) <= this.radius;
  }

  isCircleInside(circle: Circle): boolean {
    const delta = this.radius - circle.radius;
    if (delta <= 0) return false;
    return this.position.l2(circle.position) > delta;
  }

  classifyCircle(circle: Circle): ShapeRelation {
    const l2 = this.position.l2(circle.position);
    if (l2 > this.radius + circle.radius) return "outside";
    if (l2 < this.radius - circle.radius) return "inside";
    return "intersect";
  }

  isInsideRect(r: AxisRect): boolean {
    const extra = { x: this.radius, y: this.radius };
    const effectiveTopLeft = r.topLeft.add(extra);
    if (
      this.position.x < effectiveTopLeft.x ||
      this.position.y < effectiveTopLeft.y
    )
      return false;
    const bottomRight = r.bottomRight.sub(extra);
    return this.position.x <= bottomRight.x && this.position.y <= bottomRight.y;
  }

  isInsidePolygon(polygon: Polygon): boolean {
    return polygon.isCircleInside(this);
  }

  intersectsPolygon(polygon: Polygon): boolean {
    return polygon.classifyCircle(this) !== "outside";
  }

  rotated(angle: number, around?: Vector) {
    return new Circle(this.position.smoothRotate(angle, around), this.radius);
  }
}
