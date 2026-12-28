export const getInteger = (s: string) => {
  const parsed = parseFloat(s);
  if (isNaN(parsed) || !Number.isInteger(parsed)) return undefined;
  return parsed;
};

export const getFloat = (s: string) => {
  const parsed = parseFloat(s);
  if (isNaN(parsed)) return undefined;
  return parsed;
};
