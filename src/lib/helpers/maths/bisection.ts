export const bisect = (
  fn: (n: number) => boolean,
  {
    lowerBound,
    upperBound,
    guess,
    tolerance,
  }: {
    lowerBound?: number;
    guess?: number;
    upperBound?: number;
    tolerance: number;
  },
): number => {
  lowerBound ??= 0;
  if (!upperBound) {
    guess ??= 1;
    if (fn(guess)) {
      return bisect(fn, { lowerBound, upperBound: guess, tolerance });
    }
    const newGuess = guess * 2;
    if (newGuess === Infinity) return newGuess;
    return bisect(fn, { lowerBound, guess: newGuess, tolerance });
  }
  guess ??= (lowerBound + upperBound) / 2;
  if (upperBound - lowerBound < tolerance) {
    return guess;
  }
  if (fn(guess)) {
    return bisect(fn, { lowerBound, upperBound: guess, tolerance });
  }
  return bisect(fn, { lowerBound: guess, upperBound, tolerance });
};
