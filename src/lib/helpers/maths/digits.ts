export type Digit = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export function* getDigits(n: number): Iterable<Digit> {
  for (
    let magnitude = Math.pow(10, Math.floor(Math.log10(n)));
    magnitude >= 1;
    magnitude /= 10
  ) {
    yield Math.floor((n % (magnitude * 10)) / magnitude) as Digit;
  }
}

export function fromDigits(d: readonly Digit[]) {
  let result = 0;
  const dl = d.length - 1;
  for (let i = dl; i >= 0; i--) {
    result += d[i] * Math.pow(10, dl - i);
  }
  return result;
}

export function* getHexDigits(n: number): Iterable<number> {
  for (
    let magnitude = Math.pow(16, Math.floor(Math.log2(n) / 4));
    magnitude >= 1;
    magnitude /= 16
  ) {
    yield Math.floor((n % (magnitude * 16)) / magnitude) as Digit;
  }
}
