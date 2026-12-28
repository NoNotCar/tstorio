import { Counter } from "../maps";

const maxIterations = 1000;
const gcd2 = (a: number, b: number): number => {
  // largest of a and b should halve at least each iteration, so 1000 should be good for a,b < 2^500 which is > float limit
  for (let i = 0; i < maxIterations && b !== 0; i++) {
    [a, b] = [b, a % b];
  }
  return a;
};

/** Greatest common divisor - has useful behaviour for Infinity and floats */
export const gcd = (...args: (number | undefined | null)[]): number => {
  const defined = args.filter((n) => n != null && n !== Infinity) as number[];
  // check if all numbers are positive
  if (!defined.every((n) => n >= 0)) {
    throw new Error("GCD is only defined for positive numbers");
  }
  // if any number is not an integer, just return 0;
  if (!defined.every((n) => Number.isInteger(n))) {
    return 0;
  }
  switch (defined.length) {
    case 0:
      return Infinity;
    case 1:
      return defined[0];
    case 2:
      return gcd2(defined[0], defined[1]);
    default:
      return defined.reduce((a, b) => gcd2(a, b));
  }
};

const lcm2 = (a: number, b: number): number => (a * b) / gcd2(a, b);

/** Least common multiple - has useful behaviour for Infinity and floats */
export const lcm = (...args: (number | undefined | null)[]): number => {
  const defined = args.filter((n) => n != null);
  // throw if any number is negative
  if (!defined.every((n) => n >= 0)) {
    throw new Error("LCM is only defined for positive numbers");
  }
  if (defined.some((n) => !Number.isInteger(n))) return Infinity;
  switch (defined.length) {
    case 0:
      return 0;
    case 1:
      return defined[0];
    case 2:
      return lcm2(defined[0], defined[1]);
    default:
      return defined.reduce((a, b) => lcm2(a, b));
  }
};

const primeCache: number[] = [];

function* primes() {
  yield* primeCache;
  for (let p = (primeCache.at(-1) ?? 1) + 1; ; p++) {
    if (primeCache.some((op) => !(p % op))) continue;
    primeCache.push(p);
    yield p;
  }
}

export const isPrime = (n: number) => {
  if (n < 2) return false;
  for (const p of primes()) {
    if (p >= n) return true;
    if (!(n % p)) return false;
  }
};

export const factorise = (n: number): Counter<number> => {
  const result = new Counter<number>();
  for (const f of primes()) {
    if (f >= n) {
      if (n !== 1) {
        result.inc(n);
      }
      break;
    }
    while (!(n % f)) {
      n /= f;
      result.inc(f);
    }
  }
  return result;
};
