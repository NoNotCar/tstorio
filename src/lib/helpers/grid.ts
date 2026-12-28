import type { FullBounds } from "./bounds";
import type { RNG } from "./random";
import type { IVector } from "./vectors";

import { extendBounds } from "./bounds";
import { neighbours, repeatFn } from "./iterators";
import { Vector, around, unhashed, vector } from "./vectors";

export class VectorSet {
  private hashes = new Set<string>();
  private entries: Vector[] = [];

  constructor(entries?: Iterable<Vector>) {
    for (const e of entries ?? []) {
      this.add(e);
    }
  }

  add(v: Vector | VectorSet) {
    if (v instanceof VectorSet) {
      for (const sv of v) {
        this.add(sv);
      }
    } else {
      const h = v.hash;
      if (!this.hashes.has(h)) {
        this.hashes.add(h);

        this.entries.push(v);
      }
    }
  }

  remove(v: Vector) {
    const h = v.hash;
    if (this.hashes.delete(h)) {
      this.entries = this.entries.filter((e) => !e.equals(v));
    }
  }

  pop() {
    const first = this.entries.pop();
    if (first) {
      this.hashes.delete(first.hash);
      return first;
    }
  }

  has(v: Vector) {
    return this.hashes.has(v.hash);
  }

  get size() {
    return this.entries.length;
  }

  *[Symbol.iterator]() {
    for (const pos of this.entries) {
      yield pos;
    }
  }

  clear() {
    this.hashes.clear();
    this.entries = [];
  }

  map(fn: (v: Vector) => Vector) {
    const mapped = new VectorSet();
    for (const v of this) {
      mapped.add(fn(v));
    }
    return mapped;
  }

  filter(fn: (v: Vector) => boolean) {
    const filtered = new VectorSet();
    for (const v of this) {
      if (fn(v)) {
        filtered.add(v);
      }
    }
    return filtered;
  }
}

export class Grid<T> {
  protected readonly cache = new Map<string, T>();

  get total() {
    return this.cache.size;
  }

  get empty() {
    return !this.total;
  }

  constructor(from?: Grid<T>) {
    from?.cache.forEach((v, k) => {
      this.cache.set(k, v);
    });
  }

  get(pos: Vector) {
    return this.cache.get(pos.hash);
  }

  set(pos: Vector, t: T) {
    this.cache.set(pos.hash, t);
  }

  update<T2 extends T | undefined>(pos: Vector, update: (contents?: T) => T2) {
    const original = this.get(pos);
    const updated = update(original);
    if (updated !== undefined) {
      this.set(pos, updated);
    } else if (original) {
      this.del(pos);
    }
    return updated;
  }

  has(pos: Vector) {
    return this.cache.has(pos.hash);
  }

  getSet(pos: Vector, init: () => T) {
    let contents = this.get(pos);
    if (contents) return contents;
    contents = init();
    this.set(pos, contents);
    return contents;
  }

  move(from: Vector, to: Vector) {
    const t = this.get(from);
    if (!t) {
      throw new Error("Nothing there!");
    }
    this.cache.delete(from.hash);
    this.set(to, t);
  }

  swap(p1: Vector, p2: Vector) {
    const t1 = this.get(p1);
    const t2 = this.get(p2);
    if (t1 && t2) {
      this.set(p1, t2);
      this.set(p2, t1);
    } else if (t1) {
      this.move(p1, p2);
    } else if (t2) {
      this.move(p2, p1);
    }
  }

  push(origin: Vector, d: Vector, max = 1) {
    const ppos: Vector[] = [];
    for (let t = 0; t < max; t++) {
      const tpos = origin.add(d.mul(t));
      if (!this.has(tpos)) {
        break;
      } else if (t === max - 1) {
        const dpos = tpos.add(d);
        if (this.has(dpos)) {
          return 0;
        }
      }
      ppos.push(tpos);
    }
    if (!ppos.length) {
      return 0;
    }
    this.shift(ppos, d);
    return ppos.length;
  }

  shift(from: Vector[], d: Vector) {
    const ordered = [...from].sort((a, b) => b.dot(d) - a.dot(d));
    for (const opos of ordered) {
      this.move(opos, opos.add(d));
    }
  }

  del(pos: Vector) {
    this.cache.delete(pos.hash);
  }

  *[Symbol.iterator]() {
    for (const [hash, item] of this.cache.entries()) {
      yield { pos: unhashed.get(hash), item };
    }
  }

  iter() {
    return this;
  }

  clear() {
    for (const { pos } of this) {
      this.del(pos);
    }
  }

  map<R>(fn: (item: T, pos: Vector) => R | undefined) {
    const result = new Grid<Exclude<R, undefined>>();
    for (const { pos, item } of this) {
      const r = fn(item, pos);
      if (r !== undefined) {
        result.set(pos, r as Exclude<R, undefined>);
      }
    }
    return result;
  }

  *grab(
    pos: Vector,
    filter: (info: {
      item: T;
      d: Vector;
      pos: Vector;
      previous: { item: T; pos: Vector };
    }) => boolean = () => true,
    adj = around,
  ) {
    const origin = this.get(pos);
    if (!origin) {
      return;
    }
    const first = { pos, item: origin, distance: 0 };
    yield first;
    const openSet = [first];

    const connected = new VectorSet([pos]);
    for (let previous = openSet.pop(); previous; previous = openSet.pop()) {
      for (const d of adj) {
        const tpos = previous.pos.add(d);
        const target = this.get(tpos);
        if (
          target &&
          filter({ item: target, pos: tpos, d, previous }) &&
          !connected.has(tpos)
        ) {
          const next = {
            pos: tpos,
            item: target,
            distance: previous.distance + 1,
          };
          yield next;
          openSet.push(next);
          openSet.sort((a, b) => b.distance - a.distance);
          connected.add(tpos);
        }
      }
    }
  }

  *iterGrabs(filter: Parameters<typeof this.grab>[1], adj?: readonly Vector[]) {
    const checked = new VectorSet();
    for (const { pos } of this) {
      if (checked.has(pos)) continue;
      const group = [...this.grab(pos, filter, adj)];
      yield group;
      for (const { pos: gpos } of group) {
        checked.add(gpos);
      }
    }
  }

  contiguous(filter: (item: T) => boolean = () => true) {
    let origin: Vector | undefined = undefined;
    let total = 0;
    for (const { pos, item } of this) {
      if (!origin) {
        origin = pos;
      }
      if (filter(item)) {
        total += 1;
      }
    }
    if (!origin) {
      return true;
    }
    return (
      Array.from(this.grab(origin, ({ item }) => filter(item))).length === total
    );
  }

  getBounds(minSize?: Vector): FullBounds {
    let bounds = {
      minX: Infinity,
      minY: Infinity,
      maxX: -Infinity,
      maxY: -Infinity,
    };
    let hadPoints = false;
    for (const { pos } of this) {
      hadPoints = true;
      bounds = extendBounds(bounds, pos);
    }
    if (!hadPoints) {
      return {
        minX: 0,
        minY: 0,
        maxX: (minSize?.x ?? 1) - 1,
        maxY: (minSize?.y ?? 1) - 1,
      };
    }
    if (minSize) {
      bounds.maxX = Math.max(bounds.maxX, bounds.minX + minSize.x - 1);
      bounds.maxY = Math.max(bounds.maxY, bounds.minY + minSize.y - 1);
    }
    return bounds;
  }
}

const finite = (n: number) => {
  if (n === -Infinity || n === Infinity) {
    return 0;
  }
  return n;
};
export type GridBounds =
  { minX?: number; minY?: number; maxX: number; maxY: number } | Vector;
export class BoundedGrid<T> extends Grid<T> {
  size: { minX: number; minY: number; maxX: number; maxY: number };

  constructor(size: GridBounds, from?: Grid<T>) {
    super(from);
    if (size instanceof Vector) {
      this.size = { minX: 0, minY: 0, maxX: size.x - 1, maxY: size.y - 1 };
    } else {
      this.size = { minX: 0, minY: 0, ...size };
    }
  }

  static fromUnbound<T>(from: Grid<T>, options?: { minSize?: Vector }) {
    return new BoundedGrid<T>(from.getBounds(options?.minSize), from);
  }

  inside(pos: Vector) {
    return (
      this.size.minX <= pos.x &&
      this.size.minY <= pos.y &&
      this.size.maxX >= pos.x &&
      this.size.maxY >= pos.y
    );
  }

  clamp(pos: Vector) {
    if (pos.x < this.size.minX) pos = vector(this.size.minX, pos.y);
    else if (pos.x > this.size.maxX) pos = vector(this.size.maxX, pos.y);
    if (pos.y < this.size.minY) pos = vector(pos.x, this.size.minY);
    else if (pos.y > this.size.maxY) pos = vector(pos.x, this.size.maxY);
    return pos;
  }

  *xs() {
    for (let x = finite(this.size.minX); x <= finite(this.size.maxX); x++) {
      yield x;
    }
  }

  *ys() {
    for (let y = finite(this.size.minY); y <= finite(this.size.maxY); y++) {
      yield y;
    }
  }

  *iterspace() {
    for (const x of this.xs()) {
      for (const y of this.ys()) {
        const pos = vector(x, y);
        yield { pos, item: this.get(pos) };
      }
    }
  }

  *iterrows() {
    for (const y of this.ys()) {
      const contents = [];
      for (const x of this.xs()) {
        const pos = vector(x, y);
        contents.push({ pos, item: this.get(pos) });
      }
      yield contents;
    }
  }

  *emptySpace() {
    for (const { pos, item } of this.iterspace()) {
      if (item !== undefined) continue;
      yield pos;
    }
  }

  randpos(rng: RNG) {
    return vector(
      rng.randint(this.size.minX, this.size.maxX),
      rng.randint(this.size.minY, this.size.maxY),
    );
  }

  override map<O>(
    fn: (item: T, pos: Vector) => O,
  ): BoundedGrid<Exclude<O, undefined>> {
    const mapped = new BoundedGrid<Exclude<O, undefined>>(this.size);
    for (const { pos, item } of this) {
      const t = fn(item, pos);
      if (t === undefined) continue;
      mapped.set(pos, t as Exclude<O, undefined>);
    }
    return mapped;
  }

  fill(fn: (pos: Vector, prev: T | undefined) => T | undefined) {
    for (const { pos, item } of this.iterspace()) {
      if (item) continue;
      const spawn = fn(pos, item);
      if (!spawn) continue;
      this.set(pos, spawn);
    }
  }

  print(format: (item: T) => string) {
    return (
      "\n" +
      Array.from(this.iterrows(), (row) =>
        row
          .map(({ item }) => (item === undefined ? " " : format(item)))
          .join(""),
      ).join("\n")
    );
  }

  override has(pos: Vector) {
    return super.has(pos) || !this.inside(pos);
  }

  override set(pos: Vector, t: T) {
    if (!this.inside(pos)) {
      throw new Error("Not inside grid!");
    }
    return super.set(pos, t);
  }
}

export class ArrayGrid<T> {
  private readonly arr: (T | undefined)[][];

  constructor(public readonly size: Vector) {
    this.arr = [
      ...repeatFn(() => [...repeatFn(() => undefined, size.x)], size.y),
    ];
  }

  inside(pos: IVector) {
    return (
      pos.x >= 0 && pos.x < this.size.x && pos.y >= 0 && pos.y < this.size.y
    );
  }

  get(pos: IVector) {
    if (!this.inside(pos)) return undefined;
    return this.arr[pos.y][pos.x];
  }

  getRow(y: number) {
    return this.arr[y];
  }

  set(pos: IVector, item: T) {
    if (!this.inside(pos)) throw new Error("Not inside grid");
    this.arr[pos.y][pos.x] = item;
  }

  del(pos: IVector) {
    if (!this.inside(pos)) throw new Error("Not inside grid");
    this.arr[pos.y][pos.x] = undefined;
  }

  update<T2 extends T | undefined>(pos: Vector, update: (contents?: T) => T2) {
    const original = this.get(pos);
    const updated = update(original);
    if (updated !== undefined) {
      this.set(pos, updated);
    } else if (original) {
      this.del(pos);
    }
    return updated;
  }

  *xs() {
    for (let x = 0; x < this.size.x; x++) {
      yield x;
    }
  }

  *ys() {
    for (let y = 0; y < this.size.y; y++) {
      yield y;
    }
  }

  *[Symbol.iterator]() {
    for (const { pos, item } of this.iterspace()) {
      if (item === undefined) continue;
      yield { pos, item };
    }
  }

  *iterValues() {
    for (const row of this.arr) {
      yield* row;
    }
  }

  *iterspace() {
    for (const x of this.xs()) {
      for (const y of this.ys()) {
        const pos = vector(x, y);
        yield { pos, item: this.get(pos) };
      }
    }
  }

  *iterrows() {
    for (const [y, row] of this.arr.entries()) {
      yield row.map((item, x) => ({ item, pos: vector(x, y) }));
    }
  }

  *emptySpace() {
    for (const { pos, item } of this.iterspace()) {
      if (item !== undefined) continue;
      yield pos;
    }
  }

  randpos(rng: RNG) {
    return vector(
      rng.randint(0, this.size.x - 1),
      rng.randint(0, this.size.y - 1),
    );
  }

  fill(fn: (pos: Vector, prev: T | undefined) => T | undefined) {
    for (const { pos, item } of this.iterspace()) {
      if (item) continue;
      const spawn = fn(pos, item);
      if (!spawn) continue;
      this.set(pos, spawn);
    }
  }

  pathMove(invPath: IVector[]) {
    for (const [to, from] of neighbours(invPath)) {
      this.set(to, this.get(from)!);
    }
    this.del(invPath.at(-1)!);
  }

  print(format: (item: T) => string) {
    return (
      "\n" +
      Array.from(this.iterrows(), (row) =>
        row
          .map(({ item }) => (item === undefined ? " " : format(item)))
          .join(""),
      ).join("\n")
    );
  }

  get empty() {
    return this.arr.every((r) => r.every((i) => i === undefined));
  }
}
