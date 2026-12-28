export const solveQuadratic = (a: number, b: number, c: number): number[] => {
  const disc = b * b - 4 * a * c;
  if (disc < 0) return [];
  const s = Math.sqrt(disc);
  if (a > 0) {
    return [(-b - s) / (2 * a), (-b + s) / (2 * a)];
  }
  return [(-b + s) / (2 * a), (-b - s) / (2 * a)];
};
