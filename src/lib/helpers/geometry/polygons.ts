import type { IVector, Vector } from "../vectors";
import type { Circle } from "./circles";
import type { Line } from "./lines";
import type { IAxisRect } from "./rect";
import type { IShape, ShapeRelation } from "./shapes";

//import { quickDecomp } from 'poly-decomp-es';

import {
  countBy,
  every,
  maxBy,
  repeatFn,
  some,
  sortedBy,
  sumBy,
  wrappedNeighbours,
} from "../iterators";
import { vector } from "../vectors";

import { lineIntersection, linesIntersect } from "./lines";

export class Polygon implements IShape {
  points: readonly Vector[];
  private _edges?: Line[];
  private _signedArea?: number;
  private _or?: number;

  constructor(points: Iterable<Vector>) {
    this.points = [...points];
  }

  static fromRect({ topLeft, size }: IAxisRect) {
    return new Polygon([
      topLeft,
      topLeft.add({ x: size.x, y: 0 }),
      topLeft.add(size),
      topLeft.add({ x: 0, y: size.y }),
    ]);
  }

  static convexHull(points: Iterable<Vector>) {
    const pList = sortedBy(
      sortedBy(points, (p) => p.y),
      (p) => p.x,
    );
    if (pList.length <= 1) {
      throw new Error("Invalid polygon!");
    }
    const lower: Vector[] = [];
    for (const p of pList) {
      while (
        lower.length >= 2 &&
        lower[lower.length - 1]
          .sub(lower[lower.length - 2])
          .cross(p.sub(lower[lower.length - 1])) <= 0
      ) {
        lower.pop();
      }
      lower.push(p);
    }
    const upper: Vector[] = [];
    for (let i = pList.length - 1; i >= 0; i--) {
      const p = pList[i];
      while (
        upper.length >= 2 &&
        upper[upper.length - 1]
          .sub(upper[upper.length - 2])
          .cross(p.sub(upper[upper.length - 1])) <= 0
      ) {
        upper.pop();
      }
      upper.push(p);
    }
    // Remove duplicate endpoints.
    lower.pop();
    upper.pop();
    return new Polygon([...lower, ...upper]);
  }

  get edges() {
    this._edges ??= [...wrappedNeighbours(this.points)];
    return this._edges;
  }

  get signedArea() {
    this._signedArea ??= sumBy(this.edges, ([a, b]) => a.cross(b)) * 0.5;
    return this._signedArea;
  }

  get area() {
    return Math.abs(this.signedArea);
  }

  get originRadius() {
    this._or ??= maxBy(this.points, (p) => p.l2())!.score;
    return this._or;
  }

  get sides() {
    return this.points.length;
  }

  isValid(): boolean {
    return every(
      wrappedNeighbours(this.edges),
      ([e1, e2]) => e1[1].sub(e1[0]).cross(e2[1].sub(e1[0])) >= 0,
    );
  }

  isPointInside(point: Vector): boolean {
    const ray: Line = [point, vector(Infinity, point.y)];
    const intersections = countBy(this.edges, (e) => linesIntersect(ray, e));
    return !!(intersections % 2);
  }

  intersectsLine(line: Line): boolean {
    return (
      some(this.edges, (e) => linesIntersect(e, line)) ||
      line.some((l) => this.isPointInside(l))
    );
  }

  isCircleInside(circle: Circle): boolean {
    // Determine polygon winding
    const winding = this.signedArea;

    for (const [a, b] of this.edges) {
      const edgeDelta = b.sub(a);

      const toCenter = circle.position.sub(a);

      // 2D cross product
      let cross = edgeDelta.cross(toCenter);

      // Normalize sign so "inside" is positive
      if (winding < 0) {
        cross = -cross;
      }

      const edgeLength = edgeDelta.l2();

      // Perpendicular distance from center to edge
      const distance = cross / edgeLength;

      // Circle crosses outside this edge
      if (distance < circle.radius) {
        return false;
      }
    }

    return true;
  }

  classifyCircle(circle: Circle): ShapeRelation {
    if (this.isCircleInside(circle)) return "inside";
    if (some(this.edges, (line) => circle.intersectsLine(line)))
      return "intersect";
    return "outside";
  }

  isInsidePolygon(polygon: Polygon): boolean {
    return every(this.points, (p) => polygon.isPointInside(p));
  }

  intersectsPolygon(other: Polygon): boolean {
    const polygons = [this, other];

    for (const polygon of polygons) {
      // for each polygon, look at each edge of the polygon, and determine if it separates
      // the two shapes
      for (const [p1, p2] of polygon.edges) {
        // find the line perpendicular to this edge
        const normal = vector(p2.y - p1.y, p1.x - p2.x);

        const aDots = this.points.map((p) => normal.dot(p));
        const minA = Math.min(...aDots);
        const maxA = Math.max(...aDots);

        // for each vertex in the second shape, project it onto the line perpendicular to the edge
        // and keep track of the min and max of these values
        const bDots = other.points.map((p) => normal.dot(p));
        const minB = Math.min(...bDots);
        const maxB = Math.max(...bDots);

        // if there is no overlap between the projects, the edge we are looking at separates the two
        // polygons, and we know there is no overlap
        if (maxA < minB || maxB < minA) {
          return false;
        }
      }
    }
    return true;
  }

  getSkin(thickness: number, resolution = 36): Polygon {
    const angle = (Math.PI * 2) / resolution;
    const offsets = [
      ...repeatFn(
        (i) => vector(0, thickness).smoothRotate(i * angle),
        resolution,
      ),
    ];
    return Polygon.convexHull(
      this.points.flatMap((p) => offsets.map((o) => p.add(o))),
    );
  }

  // convexDecomposition(): Polygon[] {
  // 	if (this.isValid()) return [this];
  // 	const r = quickDecomp(this.points.map((p) => [p.x, p.y]));
  // 	if (!r) throw Error('decomposition went wrong?!');
  // 	return r.map((p) => new Polygon(p.map(([x, y]) => vector(x, y))));
  // }

  shifted(by: IVector) {
    return new Polygon(this.points.map((p) => p.add(by)));
  }

  rotated(angle: number, around?: Vector) {
    return new Polygon(this.points.map((p) => p.smoothRotate(angle, around)));
  }

  *sliced(line: Line): Iterable<Polygon> {
    const slicePoints: { pos: Vector; idx: number }[] = [];
    const deduplicate = (points: Vector[]) =>
      points.filter((p, i) => !points.at(i - 1)?.equals(p));
    for (const [i, edge] of this.edges.entries()) {
      const p = lineIntersection(edge, line);
      if (p === edge[1]) {
        continue;
      }
      if (p) {
        const lastSlice = slicePoints.at(-1);
        if (lastSlice) {
          yield new Polygon(
            deduplicate([
              lastSlice.pos,
              ...this.points.slice(lastSlice.idx + 1, i + 1),
              p,
            ]),
          );
        }
        slicePoints.push({ pos: p, idx: i });
      }
    }
    if (slicePoints.length > 1) {
      const lastSlice = slicePoints.at(-1)!;
      const firstSlice = slicePoints[0];
      yield new Polygon(
        deduplicate([
          lastSlice.pos,
          ...this.points.slice(lastSlice.idx + 1),
          ...this.points.slice(0, firstSlice.idx + 1),
          firstSlice.pos,
        ]),
      );
    } else {
      yield this;
    }
  }
}
