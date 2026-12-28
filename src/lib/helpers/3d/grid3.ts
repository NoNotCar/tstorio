import type { Vector3 } from "./vector3";

import { unhashed3 } from "./vector3";

export class Grid3D<T> {
  protected readonly cache = new Map<string, T>();

  get total() {
    return this.cache.size;
  }

  get empty() {
    return !this.total;
  }

  constructor(from?: Grid3D<T>) {
    from?.cache.forEach((v, k) => {
      this.cache.set(k, v);
    });
  }

  get(pos: Vector3) {
    return this.cache.get(pos.hash);
  }

  set(pos: Vector3, t: T) {
    this.cache.set(pos.hash, t);
  }

  update(pos: Vector3, update: (contents?: T) => T | undefined) {
    const original = this.get(pos);
    const updated = update(original);
    if (updated !== undefined) {
      this.set(pos, updated);
    } else if (original) {
      this.del(pos);
    }
  }

  has(pos: Vector3) {
    return this.cache.has(pos.hash);
  }

  getSet(pos: Vector3, init: () => T) {
    let contents = this.get(pos);
    if (contents) return contents;
    contents = init();
    this.set(pos, contents);
    return contents;
  }

  move(from: Vector3, to: Vector3) {
    const t = this.get(from);
    if (!t) {
      throw new Error("Nothing there!");
    }
    this.cache.delete(from.hash);
    this.set(to, t);
  }

  swap(p1: Vector3, p2: Vector3) {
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

  push(origin: Vector3, d: Vector3, max = 1) {
    const ppos: Vector3[] = [];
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

  shift(from: Vector3[], d: Vector3) {
    const ordered = [...from].sort((a, b) => b.dot(d) - a.dot(d));
    for (const opos of ordered) {
      this.move(opos, opos.add(d));
    }
  }

  del(pos: Vector3) {
    this.cache.delete(pos.hash);
  }

  *[Symbol.iterator]() {
    for (const [hash, item] of this.cache.entries()) {
      yield { pos: unhashed3.get(hash), item };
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

  // *grab(
  //   pos: Vector3,
  //   filter: (info: { item: T; d: Vector3; pos: Vector3 }) => boolean = () => true,
  //   adj = around
  // ) {
  //   const origin = this.get(pos);
  //   if (!origin) {
  //     return;
  //   }
  //   yield { pos, item: origin };
  //   const openSet: Vector3[] = [pos];
  //   const connected = new Set([pos]);
  //   while (openSet.length) {
  //     const opos = openSet.pop()!;
  //     for (const d of adj) {
  //       const tpos = opos.add(d);
  //       const target = this.get(tpos);
  //       if (target && filter({ item: target, pos: tpos, d }) && !connected.has(tpos)) {
  //         yield { pos: tpos, item: target };
  //         openSet.push(tpos);
  //         connected.add(tpos);
  //       }
  //     }
  //   }
  // }

  // contiguous(filter: (item: T) => boolean = () => true) {
  //   let origin: Vector3 | undefined = undefined;
  //   let total = 0;
  //   for (const { pos, item } of this) {
  //     if (!origin) {
  //       origin = pos;
  //     }
  //     if (filter(item)) {
  //       total += 1;
  //     }
  //   }
  //   if (!origin) {
  //     return true;
  //   }
  //   return Array.from(this.grab(origin, ({ item }) => filter(item))).length === total;
  // }
}
