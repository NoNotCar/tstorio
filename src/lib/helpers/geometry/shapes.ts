import type { Vector } from "../vectors";
import type { Circle } from "./circles";
import type { Line } from "./lines";
import type { AxisRect } from "./rect";

import { Polygon } from "./polygons";

export type ShapeRelation = "inside" | "intersect" | "outside";
export interface IShape {
  isPointInside(point: Vector): boolean;
  intersectsLine(line: Line): boolean;
  isCircleInside(circle: Circle): boolean;
  classifyCircle(circle: Circle): ShapeRelation;
  isInsideRect?(rect: AxisRect): boolean;
  isInsidePolygon(polygon: Polygon): boolean;
  intersectsPolygon(polygon: Polygon): boolean;
  rotated(angle: number, around?: Vector): IShape;
}

export const shapesIntersect = (a: Circle | Polygon, b: Circle | Polygon) => {
  if ("radius" in b) {
    return a.classifyCircle(b) !== "outside";
  }
  return a.intersectsPolygon(b);
};

export const isInsideRect = (s: IShape, r: AxisRect) =>
  s.isInsideRect?.(r) ?? s.isInsidePolygon(Polygon.fromRect(r));
