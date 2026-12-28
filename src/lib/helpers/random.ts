import seedrandom from "seedrandom";

export class Distribution<T> {
  public readonly cumulative: { item: T; total: number }[] = [];
  public readonly total: number;

  constructor(entries: Iterable<readonly [T, number]>) {
    let total = 0;
    for (const [item, p] of entries) {
      total += p;
      this.cumulative.push({ item, total });
    }
    this.total = total;
  }
}

export class RNG {
  public readonly rng: typeof Math.random;

  constructor(seed?: string) {
    this.rng = seed === undefined ? Math.random : seedrandom(seed);
  }

  randint(mn: number, mx: number) {
    return Math.floor(this.rng() * (mx - mn + 1)) + mn;
  }

  randbool() {
    return !!this.randint(0, 1);
  }

  randfloat(mn: number, mx: number) {
    return this.rng() * (mx - mn) + mn;
  }

  choice<T>(arr: readonly T[]): T {
    return arr[this.randint(0, arr.length - 1)];
  }

  *multiChoice<T>(options: readonly T[], n: number) {
    for (let i = 0; i < n; i++) {
      yield this.choice(options);
    }
  }

  chance(prob: number) {
    return this.rng() < prob;
  }

  shuffle<T>(arr: T[]) {
    let j, x, index;
    for (index = arr.length - 1; index > 0; index--) {
      j = this.randint(0, index);
      x = arr[index];
      arr[index] = arr[j];
      arr[j] = x;
    }
    return arr;
  }

  shuffled<T>(arr: Iterable<T>) {
    return this.shuffle([...arr]);
  }

  sample<T>(ts: Iterable<T>, n: number) {
    return this.shuffled(ts).slice(0, n);
  }

  seed() {
    return this.randint(0, Number.MAX_SAFE_INTEGER);
  }

  step() {
    this.rng();
  }

  biasedChoice<T>(options: Distribution<T> | Map<T, number>) {
    const dist =
      options instanceof Distribution
        ? options
        : new Distribution(options.entries());
    const r = this.randfloat(0, dist.total);
    for (const { total, item } of dist.cumulative) {
      if (total >= r) {
        return item;
      }
    }
    return dist.cumulative.at(-1)!.item;
  }

  // daily methods

  dailyChoice<T extends { introduced: number }>(
    options: T[],
    day: number,
    introducedLate = false,
  ): T {
    const introducedToday = options.find((o) => o.introduced === day);
    if (introducedToday) {
      return introducedToday;
    }
    const filtered = options.filter((o) => o.introduced <= day);
    if (introducedLate && filtered.length === 1) {
      return filtered[0];
    }
    return this.choice(filtered);
  }

  dailyOptional<T extends { introduced: number }>(
    options: T[],
    day: number,
    probability = 0.5,
  ): T | undefined {
    const introducedToday = options.find((o) => o.introduced === day);
    if (introducedToday) {
      return introducedToday;
    }
    const filtered = options.filter((o) => o.introduced <= day);
    if (!filtered.length || this.chance(1 - probability)) return undefined;
    return this.choice(filtered);
  }

  dailyChance({
    introduced,
    probability,
    day,
  }: {
    introduced: number;
    probability: number;
    day: number;
  }) {
    if (day < introduced) return false;
    if (day === introduced) return true;
    return this.chance(probability);
  }
}

export const globalRNG = new RNG();

export const getRandomSeed = () =>
  globalRNG.randint(0, Number.MAX_SAFE_INTEGER);
