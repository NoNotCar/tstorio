import { toRomanNumerals } from "./roman";

describe("toRomanNumerals", () => {
  it("works for 8", () => {
    expect(toRomanNumerals(8)).toBe("VIII");
  });

  it("works for 1999", () => {
    expect(toRomanNumerals(1999)).toBe("MCMXCIX");
  });

  it("works for 1467", () => {
    expect(toRomanNumerals(1467)).toBe("MCDLXVII");
  });
});
