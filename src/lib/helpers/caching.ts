export class CacheMap<K, T> {
  private gen: (key: K) => T;
  private cache = new Map<K, T>();

  constructor(generate: (key: K) => T) {
    this.gen = generate;
  }

  get(k: K): T {
    let result = this.cache.get(k);
    if (result !== undefined) {
      return result;
    }
    result = this.gen(k);
    this.cache.set(k, result);
    return result;
  }
}

export const cached = <T>(gen: () => T) => {
  let res: T | undefined;
  return () => {
    res ??= gen();
    return res;
  };
};

export const cachedFn = <T, R>(fn: (t: T) => R): ((t: T) => R) => {
  const c = new Map<T, R>();
  return (t: T) => {
    const s = c.get(t);
    if (s) return s;
    const r = fn(t);
    c.set(t, r);
    return r;
  };
};

export const asyncCached = <T>(gen: () => Promise<T>) => {
  let prom: Promise<T> | undefined;
  return async () => {
    prom ??= gen();
    return await prom;
  };
};

export class CachedList<T> {
  private generated: T[] = [];
  private iterator: Iterator<T> | null = null;
  private done = false;

  constructor(private gen: () => Iterable<T>) {}

  invalidate(): void {
    this.generated = [];
    this.iterator = null;
    this.done = false;
  }

  private ensureIterator(): Iterator<T> {
    if (!this.iterator) {
      this.iterator = this.gen()[Symbol.iterator]();
    }
    return this.iterator;
  }

  private generateUntil(index: number): void {
    if (this.done) {
      return;
    }

    const it = this.ensureIterator();

    while (this.generated.length <= index) {
      const next = it.next();

      if (next.done) {
        this.done = true;
        return;
      }

      this.generated.push(next.value);
    }
  }

  get(index: number): T | undefined {
    if (index < 0) {
      return undefined;
    }

    this.generateUntil(index);
    return this.generated[index];
  }

  *[Symbol.iterator](): Iterator<T> {
    let index = 0;

    while (true) {
      this.generateUntil(index);

      if (index >= this.generated.length) {
        return;
      }

      yield this.generated[index++];
    }
  }
}
