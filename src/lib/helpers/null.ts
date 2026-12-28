export const refine = <I, O>(
  iterable: Iterable<I>,
  fn: (i: I, idx: number) => O | undefined,
): O[] => {
  const result: O[] = [];
  let idx = 0;
  for (const item of iterable) {
    const processed = fn(item, idx);
    if (processed !== undefined) {
      result.push(processed);
    }
    idx++;
  }
  return result;
};

export const refineSet = <I, O>(
  iterable: Iterable<I>,
  fn: (i: I, idx: number) => O | undefined,
): Set<O> => {
  const result = new Set<O>();
  let idx = 0;
  for (const item of iterable) {
    const processed = fn(item, idx);
    if (processed !== undefined) {
      result.add(processed);
    }
    idx++;
  }
  return result;
};

export const refineMap = <I, K, V>(
  iterable: Iterable<I>,
  fn: (i: I, idx: number) => [K, V] | undefined,
): Map<K, V> => {
  const result = new Map<K, V>();
  let idx = 0;
  for (const item of iterable) {
    const processed = fn(item, idx);
    if (processed !== undefined) {
      result.set(...processed);
    }
    idx++;
  }
  return result;
};
