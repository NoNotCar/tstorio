import { lerp } from "./maths/maths";

export function* withIndex<T>(i: Iterable<T>) {
  let idx = 0;
  for (const t of i) {
    yield { idx, item: t };
    idx++;
  }
}

export const sum = (numbers: Iterable<number>) => {
  let s = 0;
  for (const n of numbers) {
    s += n;
  }
  return s;
};

export const sumBy = <T>(iterable: Iterable<T>, fn: (t: T) => number) => {
  let s = 0;
  for (const i of iterable) {
    s += fn(i);
  }
  return s;
};

export const itemCount = <T>(iterable: Iterable<T>) => {
  let c = 0;
  for (const _ of iterable) {
    c++;
  }
  return c;
};

export const countBy = <T>(
  iterable: Iterable<T>,
  fn: (t: T) => boolean,
  options?: { max?: number },
) => {
  let c = 0;
  for (const i of iterable) {
    if (fn(i)) {
      c++;
    }
    if (options?.max && c >= options.max) {
      return options.max;
    }
  }
  return c;
};

export const maxBy = <T>(
  iterable: Iterable<T>,
  fn: (t: T) => number | undefined,
) => {
  let max: { item: T; score: number; index: number } | undefined;
  let index = 0;
  for (const item of iterable) {
    const score = fn(item);
    if (score === undefined) continue;
    if (!max || score > max.score) {
      max = { item, score, index };
    }
    index++;
  }
  return max;
};

const invertResult = <T extends { score: number } | undefined>(r: T): T =>
  r
    ? {
        ...r,
        score: r?.score ? -r.score : r?.score,
      }
    : r;
export const minBy = <T>(
  iterable: Iterable<T>,
  fn: (t: T) => number | undefined,
) =>
  invertResult(
    maxBy(iterable, (t) => {
      const f = fn(t);
      return f ? -f : f;
    }),
  );

export const multiMaxBy = <T>(
  iterable: Iterable<T>,
  fn: (t: T) => number | undefined,
) => {
  let max: { items: T[]; score: number } = { items: [], score: -Infinity };
  for (const item of iterable) {
    const score = fn(item);
    if (score === undefined) continue;
    if (!max || score > max.score) {
      max = { items: [item], score };
    } else if (score === max.score) {
      max.items.push(item);
    }
  }
  return max;
};

export const multiMinBy = <T>(
  iterable: Iterable<T>,
  fn: (t: T) => number | undefined,
) =>
  invertResult(
    multiMaxBy(iterable, (t) => {
      const f = fn(t);
      return f ? -f : f;
    }),
  );

export const sortedBy = <T>(
  iterable: Iterable<T>,
  fn: (t: T) => number,
  ...fns: ((t: T) => number)[]
): T[] => {
  fns = [fn, ...fns];
  const result = [...iterable];
  for (const f of fns.reverse()) {
    result.sort((a, b) => f(a) - f(b));
  }
  return result;
};

export function* findIndexes<T>(
  iterable: Iterable<T>,
  filter: (t: T) => boolean,
) {
  let idx = 0;
  for (const item of iterable) {
    if (filter(item)) {
      yield idx;
    }
    idx++;
  }
}

export function* range(min: number, max: number, step = 1) {
  for (let i = min; i <= max; i += step) {
    yield i;
  }
}

export function* reverseRange(max: number, min: number, step = 1) {
  for (let i = max; i >= min; i -= step) {
    yield i;
  }
}

export function numericRange<T>(i: Iterable<T>, fn: (t: T) => number) {
  let min = Infinity;
  let max = -Infinity;
  for (const t of i) {
    const f = fn(t);
    if (f < min) {
      min = f;
    }
    if (f > max) {
      max = f;
    }
  }
  if (min > max) return 0;
  return max - min;
}

export const some = <T>(i: Iterable<T>, fn: (t: T) => boolean) => {
  for (const t of i) {
    if (fn(t)) return true;
  }
  return false;
};

export const every = <T>(i: Iterable<T>, fn: (t: T) => boolean) => {
  for (const t of i) {
    if (!fn(t)) return false;
  }
  return true;
};

export const empty = (i: Iterable<unknown>) => {
  for (const _ of i) {
    return false;
  }
  return true;
};

export const hasCount = (i: Iterable<unknown>, n: number) => {
  for (const _ of i) {
    n--;
    if (n < 0) {
      return false;
    }
  }
  return n === 0;
};

export const hasMoreThan = (i: Iterable<unknown>, n: number) => {
  for (const _ of i) {
    n--;
    if (n < 0) {
      return true;
    }
  }
  return false;
};

export const hasLessThan = (i: Iterable<unknown>, n: number) =>
  !hasMoreThan(i, n - 1);

export const isUnique = <T, V = T>(i: Iterable<T>, fn?: (t: T) => V) => {
  const seen = new Set<V>();
  for (const t of i) {
    const v = fn ? fn(t) : (t as unknown as V);
    if (v === undefined) continue;
    if (seen.has(v)) {
      return false;
    }
    seen.add(v);
  }
  return true;
};

export const deduplicateBy = <T>(
  i: Iterable<T>,
  hash: (t1: T) => string | number,
  keep?: (t1: T, t2: T) => T,
) => {
  const seen = new Map<string | number, { index: number; item: T }>();
  const result: T[] = [];
  for (const t of i) {
    const h = hash(t);
    const s = seen.get(h);
    if (!s) {
      seen.set(h, { item: t, index: result.length });
      result.push(t);
    } else if (keep) {
      const k = keep(s.item, t);
      result[s.index] = k;
      seen.set(h, { ...s, item: k });
    }
  }
  return result;
};

export function* until<T>(i: Iterable<T>, f: (t: T) => boolean): Iterable<T> {
  for (const t of i) {
    if (f(t)) return;
    yield t;
  }
}

export function last<T>(i: Iterable<T>, f: (t: T) => boolean): T | undefined {
  let l: T | undefined;
  for (const t of i) {
    if (!f(t)) return l;
    l = t;
  }
}

export function* repeatFn<T>(
  f: (idx: number) => T,
  count: number,
): Iterable<T> {
  for (let i = 0; i < count; i++) {
    yield f(i);
  }
}

export function* repeatUntil<T>(
  f: (idx: number) => T,
  u: (t: T) => boolean,
): Iterable<T> {
  for (let i = 0; ; i++) {
    const t = f(i);
    if (u(t)) return;
    yield t;
  }
}

export const frange = (start: number, end: number, points: number) =>
  repeatFn((i) => lerp(start, end, i / (points - 1)), points);

export const findAll = <T>(i: Iterable<T>, fn: (t: T) => boolean): T[] => {
  const result: T[] = [];
  for (const t of i) {
    if (fn(t)) {
      result.push(t);
    }
  }
  return result;
};

const defaultEq = (t1: unknown, t2: unknown) => t1 === t2;
export const sequenceEqual = <T, T2 = T>(
  i1: Iterable<T>,
  i2: Iterable<T2>,
  eq?: (t1: T, t2: T2) => boolean,
) => {
  eq ??= defaultEq;

  const it1 = i1[Symbol.iterator]();
  const it2 = i2[Symbol.iterator]();

  while (true) {
    const r1 = it1.next();
    const r2 = it2.next();

    if (r1.done && r2.done) {
      return true; // Both sequences are done
    }

    if (r1.done !== r2.done) {
      return false; // One sequence ended before the other
    }

    if (!eq(r1.value as T, r2.value as T2)) {
      return false; // Values not equal
    }
  }
};

export const setEqual = <T extends string | number>(
  a: Iterable<T>,
  b: Iterable<T>,
) => {
  const s1 = new Set(a);
  const s2 = new Set(b);
  return s1.size === s2.size && every(s1, (t) => s2.has(t));
};

export function* neighbourWise<T>(l: readonly T[]) {
  for (let i = 0; i < l.length; i++) {
    yield {
      prev: i ? l[i - 1] : undefined,
      current: l[i],
      next: l.at(i + 1),
      idx: i,
    };
  }
}

export function* neighbours<T>(i: Iterable<T>): Iterable<[T, T]> {
  let prev: T | undefined;
  for (const t of i) {
    if (prev !== undefined) {
      yield [prev, t];
    }
    prev = t;
  }
}

export function* wrappedNeighbours<T>(l: readonly T[]): Iterable<[T, T]> {
  for (let i = 0; i < l.length; i++) {
    yield [l[i], l[(i + 1) % l.length]];
  }
}

export const first = <T>(
  i: Iterable<T>,
  fn: (t: T) => boolean | undefined,
): T | undefined => {
  for (const t of i) {
    if (fn(t)) {
      return t;
    }
  }
};

export const refineFirst = <T, R>(
  i: Iterable<T>,
  fn: (t: T, i: number) => R | undefined,
): R | undefined => {
  let idx = 0;
  for (const t of i) {
    const r = fn(t, idx);
    if (r !== undefined) {
      return r;
    }
    idx++;
  }
};

export const single = <T>(i: Iterable<T>, fn?: (t: T) => boolean) => {
  let one: T | undefined;
  for (const t of i) {
    if (fn && !fn(t)) continue;
    if (one) return false;
    one = t;
  }
  return one;
};

export function* allPairs<T>(ts: readonly T[]): Iterable<[T, T]> {
  for (const [i, t] of ts.entries()) {
    for (const ot of ts.slice(i + 1)) {
      yield [t, ot];
    }
  }
}

export function* chunk<T>(items: Iterable<T>, size: number) {
  let currentResult = [];
  for (const i of items) {
    currentResult.push(i);
    if (currentResult.length === size) {
      yield currentResult;
      currentResult = [];
    }
  }
  if (currentResult.length) {
    yield currentResult;
  }
}

export function generatorReturn<T>(
  generator: Generator<unknown, T, unknown>,
): T {
  while (true) {
    const result = generator.next();
    if (result.done) {
      return result.value;
    }
  }
}

export function* zip<T1, T2>(
  i1: Iterable<T1>,
  i2: Iterable<T2>,
): Iterable<[T1, T2]> {
  const it1 = i1[Symbol.iterator]();
  const it2 = i2[Symbol.iterator]();

  while (true) {
    const r1 = it1.next();
    const r2 = it2.next();
    if (r1.done || r2.done) return;
    yield [r1.value, r2.value];
  }
}

export function* chain<T>(...iterables: Iterable<T>[]): Iterable<T> {
  for (const i of iterables) {
    yield* i;
  }
}
