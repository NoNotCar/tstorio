export const clamp = (n: number, min: number, max: number) =>
  Math.min(Math.max(n, min), max);

export const typedSign = Math.sign as (n: number) => -1 | 0 | 1;

export const lerp = (start: number, end: number, amount: number) =>
  start + (end - start) * amount;
export const clampedLerp = (start: number, end: number, amount: number) =>
  lerp(start, end, clamp(amount, 0, 1));

export const inverseLerp = (start: number, end: number, result: number) =>
  clamp((result - start) / (end - start), 0, 1);

export const circleLerp = (
  startAngle: number,
  endAngle: number,
  amount: number,
) => {
  const TAU = Math.PI * 2;

  let diff = endAngle - startAngle;

  // Wrap difference into [-π, π]
  if (diff > Math.PI) diff -= TAU;
  if (diff < -Math.PI) diff += TAU;

  let result = startAngle + diff * amount;

  // Normalize back into [0, 2π)
  result %= TAU;
  if (result < 0) result += TAU;

  return result;
};

export const sigmoid = (n: number, min: number, max: number) =>
  lerp(min, max, 1 / (1 + Math.exp(-n)));

export const roundAndRemainder = (n: number) => {
  const rounded = Math.round(n);
  return { rounded, remainder: n - rounded };
};

export const pmod = (n: number, r: number) => (n + r) % r;

export const absClamped = (n: number, l: number) => clamp(n, -l, l);

export const isPrime = (n: number): boolean => {
  if (n <= 1) return false; // 0 and 1 are not prime
  if (n === 2) return true; // 2 is the only even prime number
  if (n % 2 === 0) return false; // eliminate even numbers

  const sqrt = Math.sqrt(n);
  for (let i = 3; i <= sqrt; i += 2) {
    if (n % i === 0) return false;
  }

  return true;
};

export const isSemiprime = (n: number): boolean => {
  if (n <= 3) return false;
  if (n % 2 === 0) return isPrime(n / 2);
  const sqrt = Math.sqrt(n);
  for (let i = 3; i <= sqrt; i += 2) {
    if (n % i === 0) return isPrime(n / i);
  }
  return false;
};

export const factorial = (n: number) => {
  let res = 1;
  for (let m = 2; m <= n; m++) {
    res *= m;
  }
  return res;
};

export const semifactorial = (n: number) => {
  let res = 1;
  for (let m = 2 + (n % 2); m <= n; m += 2) {
    res *= m;
  }
  return res;
};

export const nCr = (n: number, r: number) => {
  if (r > n) {
    return 0;
  }
  let i = 1;
  for (let d = 1; d <= r; d++) {
    i *= n--;
    i /= d;
  }
  return i;
};

export function* fibonaccis() {
  let a = 1;
  let b = 1;
  while (true) {
    yield a;
    const s = a + b;
    a = b;
    b = s;
  }
}

export const triangle = (n: number) => {
  if (n <= 0) return 0;
  return (n * (n + 1)) / 2;
};

export const parity = (...args: (number | boolean)[]) => {
  let s = 0;
  for (const a of args) {
    if (a === true) {
      s += 1;
    } else if (typeof a === "number") {
      s += a;
    }
  }
  return s % 2;
};
