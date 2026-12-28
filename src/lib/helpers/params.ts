import { getInteger } from "./parsing";

export const getIntegerParam = (
  url: URL,
  param: string,
  options?: { min?: number; max?: number },
): number | undefined => {
  const s = url.searchParams.get(param);
  if (!s) return undefined;
  const n = getInteger(s);
  if (n === undefined) return;
  if (options?.min && n < options.min) return;
  if (options?.max && n > options.max) return;
  return n;
};
