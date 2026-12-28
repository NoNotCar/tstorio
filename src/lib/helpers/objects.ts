export const invert = <
  K extends string | number | symbol,
  V extends string | number | symbol,
>(
  obj: Record<K, V>,
): Map<V, K> => new Map(Object.entries(obj).map(([k, v]) => [v as V, k as K]));

export const mapToObject = <T, K extends string | number, V>(
  arr: readonly T[],
  keyFn: (t: T) => K,
  valueFn: (t: T) => V,
) => Object.fromEntries(arr.map((t) => [keyFn(t), valueFn(t)])) as Record<K, V>;

export const keyMap = <
  K extends string | number | symbol,
  K2 extends string | number | symbol,
  V,
>(
  obj: Record<K, V>,
  fn: (k: K) => K2,
) =>
  Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [fn(k as K), v]),
  ) as Record<K2, V>;

export const keyValueMap = <
  K extends string | number | symbol,
  K2 extends string | number | symbol,
  V,
  V2,
>(
  obj: Record<K, V>,
  k: (k: K) => K2,
  v: (v: V) => V2,
) =>
  Object.fromEntries(
    Object.entries(obj).map(([key, value]) => [k(key as K), v(value as V)]),
  ) as Record<K2, V2>;

export const getStringProperty = (
  obj: Record<string, unknown>,
  property: string,
): string | undefined => {
  if (!(property in obj)) return undefined;
  const v = obj[property];
  if (typeof v !== "string") return undefined;
  return v;
};

export const getNumberProperty = (
  obj: Record<string, unknown>,
  property: string,
): number | undefined => {
  if (!(property in obj)) return undefined;
  const v = obj[property];
  if (typeof v !== "number") return undefined;
  return v;
};

export const defineMap =
  <V>() =>
  <const T extends string>(obj: Record<T, V>) =>
    obj;
