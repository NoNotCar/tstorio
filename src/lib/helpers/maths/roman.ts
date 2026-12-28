const numerals: [string, number][] = [
  ["M", 1000],
  ["D", 500],
  ["C", 100],
  ["L", 50],
  ["X", 10],
  ["V", 5],
  ["I", 1],
];

export const toRomanNumerals = (n: number) => {
  if (!n) return "0";
  const result: string[] = [];
  for (const [s, v] of numerals) {
    while (n >= v) {
      n -= v;
      result.push(s);
    }
    const subtractor = numerals.find(([_, ov]) => ov < v / 2);
    if (subtractor && subtractor[1] < v / 2) {
      const sv = v - subtractor[1];
      if (n >= sv) {
        result.push(subtractor[0], s);
        n -= sv;
      }
    }
  }
  return result.join("");
};
