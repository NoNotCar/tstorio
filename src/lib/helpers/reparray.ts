import { sumBy } from "./iterators";

export class RepArray<T> {
  private data: [T, number][] = [];

  constructor(from?: Iterable<T>) {
    if (!from) return;
    for (const f of from) {
      this.push(f);
    }
  }

  push(t: T) {
    const last = this.data.at(-1);
    if (last?.[0] === t) {
      last[1]++;
    } else {
      this.data.push([t, 1]);
    }
  }

  *[Symbol.iterator]() {
    for (const [t, n] of this.data) {
      for (let i = 0; i < n; i++) {
        yield t;
      }
    }
  }

  serialised(): readonly [T, number][] {
    return this.data;
  }

  static deserialise<T>(data: ReturnType<RepArray<T>["serialised"]>) {
    const r = new RepArray<T>();
    r.data = [...data];
    return r;
  }

  get length() {
    return sumBy(this.data, ([, n]) => n);
  }
}
