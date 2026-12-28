import {
  range,
  sequenceEqual,
  sortedBy,
  allPairs,
  frange,
  deduplicateBy,
  hasLessThan,
  hasMoreThan,
  hasCount,
  zip,
} from "./iterators";

describe("sortedBy", () => {
  it("sorts ascending", () => {
    expect(sortedBy(range(0, 10), (n) => n)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
  });
});

describe("sequenceEqual", () => {
  it("works for number arrays", () => {
    expect(sequenceEqual([1, 2, 3], [1, 2, 3])).toBe(true);
    expect(sequenceEqual([1, 2, 3], [1, 4, 3])).toBe(false);
    expect(sequenceEqual([1, 2, 3], [1])).toBe(false);
    expect(sequenceEqual([], [1])).toBe(false);
  });
});

describe("allPairs", () => {
  it("works for empty array", () => {
    expect([...allPairs([])]).toEqual([]);
  });

  it("works for single item array", () => {
    expect([...allPairs([1])]).toEqual([]);
  });

  it("works for three-element array", () => {
    expect([...allPairs([1, 2, 3])]).toEqual([
      [1, 2],
      [1, 3],
      [2, 3],
    ]);
  });
});

describe("frange", () => {
  it("evenly distributes points over range", () => {
    expect([...frange(1, 3, 5)]).toEqual([1, 1.5, 2, 2.5, 3]);
  });
});

describe("deduplicateBy", () => {
  it("deduplicates items based off hash", () => {
    expect(
      deduplicateBy(
        ["car", "dog", "potato", "fog", "pool", "blonde"],
        (s) => s.length,
      ),
    ).toEqual(["car", "potato", "pool"]);
  });

  it("respects keep function", () => {
    expect(
      deduplicateBy(
        ["car", "dog", "potato", "fog", "pool", "blonde"],
        (s) => s.length,
        (a, b) => (a.charCodeAt(0) < b.charCodeAt(0) ? a : b),
      ),
    ).toEqual(["car", "blonde", "pool"]);
  });
});

describe("hasLessThan", () => {
  it("returns true for shorter than n", () => {
    expect(hasLessThan([1, 2], 3)).toBe(true);
  });

  it("returns false for longer or equal to n", () => {
    expect(hasLessThan([1, 2], 2)).toBe(false);
    expect(hasLessThan([1, 2], 1)).toBe(false);
  });
});

describe("hasMoreThan", () => {
  it("returns true for longer than n", () => {
    expect(hasMoreThan([1, 2, 3, 4], 3)).toBe(true);
  });

  it("returns false for shorter or equal to n", () => {
    expect(hasMoreThan([1, 2], 2)).toBe(false);
    expect(hasMoreThan([1, 2], 3)).toBe(false);
  });
});

describe("hasCount", () => {
  it("returns true for exactly n", () => {
    expect(hasCount([1, 2, 3, 4], 4)).toBe(true);
  });

  it("returns false for shorter or longer than n", () => {
    expect(hasCount([1, 2], 3)).toBe(false);
    expect(hasCount([1, 2], 1)).toBe(false);
  });
});

describe("zip", () => {
  it("zips two sequences", () => {
    expect([...zip([1, 2, 3], [4, 5, 6])]).toEqual([
      [1, 4],
      [2, 5],
      [3, 6],
    ]);
  });

  it("stops on the shorter sequence", () => {
    expect([...zip([1, 2, 3], [4, 5])]).toEqual([
      [1, 4],
      [2, 5],
    ]);
  });
});
