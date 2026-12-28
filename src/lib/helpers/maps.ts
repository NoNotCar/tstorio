import { sumBy } from "./iterators";

export class Counter<T> {
  private counts: Map<T, number>;

  constructor(counts?: Counter<T> | Map<T, number>) {
    this.counts = new Map(counts);
  }

  static fromArray<T>(arr: Iterable<T>) {
    const res = new Counter<T>();
    for (const item of arr) {
      res.inc(item);
    }
    return res;
  }

  [Symbol.iterator]() {
    return this.counts[Symbol.iterator]();
  }

  entries() {
    return this.counts.entries();
  }

  get(item: T) {
    return this.counts.get(item) ?? 0;
  }

  inc(item: T) {
    this.counts.set(item, this.get(item) + 1);
  }

  dec(item: T) {
    this.counts.set(item, this.get(item) - 1);
  }

  transform(f: (item: T) => T) {
    this.counts = new Map(
      [...this.counts.entries()].map(([e, n]) => [f(e), n]),
    );
  }

  clear(item: T) {
    this.counts.delete(item);
  }

  get total() {
    let total = 0;
    for (const c of this.counts.values()) {
      total += c;
    }
    return total;
  }

  *nonZero() {
    for (const [i, c] of this) {
      if (c > 0) {
        yield [i, c];
      }
    }
  }

  get size() {
    return sumBy(this.nonZero(), () => 1);
  }

  hasAll(items: T[] | Counter<T>) {
    const counts = items instanceof Counter ? items : Counter.fromArray(items);
    for (const [i, c] of counts) {
      if (this.get(i) < c) {
        return false;
      }
    }
    return true;
  }

  equivalent(other: Counter<T>) {
    return this.hasAll(other) && other.hasAll(this);
  }
}

export class DefaultMap<K, T> {
  private inner = new Map<K, T>();

  constructor(private dft: (k: K) => T) {}

  get(k: K) {
    let v = this.inner.get(k);
    if (v !== undefined) return v;
    v = this.dft(k);
    this.inner.set(k, v);
    return v;
  }

  update(k: K, f: (t: T) => T) {
    this.inner.set(k, f(this.inner.get(k) ?? this.dft(k)));
  }

  frozen(): ReadonlyMap<K, T> {
    return this.inner;
  }

  frozenMap<T2>(fn: (t: T, k: K) => T2): ReadonlyMap<K, T2> {
    return new Map(
      Array.from(this.frozen().entries(), ([k, t]) => [k, fn(t, k)]),
    );
  }
}

export const LazyMap = DefaultMap;

export class ListMap<K, T> extends DefaultMap<K, T[]> {
  constructor() {
    super(() => []);
  }

  push(k: K, t: T) {
    this.get(k).push(t);
  }

  static fromCategories<K, T>(items: Iterable<T>, categorise: (t: T) => K) {
    const result = new ListMap<K, T>();
    for (const i of items) {
      result.push(categorise(i), i);
    }
    return result;
  }
}

export class BiMap<A, B> {
  private normal: Map<A, B>;
  private reverse: Map<B, A>;

  constructor(data: readonly (readonly [A, B])[] = []) {
    this.normal = new Map(data);
    this.reverse = new Map(data.map(([a, b]) => [b, a]));
  }

  lookup(a: A) {
    return this.normal.get(a);
  }

  reverseLookup(b: B) {
    return this.reverse.get(b);
  }

  add(a: A, b: B) {
    this.normal.set(a, b);
    this.reverse.set(b, a);
  }
}
