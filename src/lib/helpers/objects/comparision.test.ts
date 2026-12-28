import dayjs from "dayjs";

import { deepEquals, getDeepChanges } from "./comparison";

describe("deepEquals", () => {
  it("should compare a string", () => {
    expect(deepEquals("hello", "hello")).toBe(true);
    expect(deepEquals("hello", "world")).toBe(false);
  });
  it("should compare a number", () => {
    expect(deepEquals(123, 123)).toBe(true);
    expect(deepEquals(123, 456)).toBe(false);
  });
  it("should compare a boolean", () => {
    expect(deepEquals(true, true)).toBe(true);
    expect(deepEquals(true, false)).toBe(false);
  });
  it("should compare null and undefined", () => {
    expect(deepEquals(null, null)).toBe(true);
    expect(deepEquals(undefined, undefined)).toBe(true);
    expect(deepEquals(null, undefined)).toBe(false);
    expect(deepEquals(undefined, null)).toBe(false);
  });
  it("should compare an array", () => {
    expect(deepEquals(["hello", 123, true], ["hello", 123, true])).toBe(true);
    expect(deepEquals(["hello", 123, true], ["hello", 123, false])).toBe(false);
    expect(deepEquals(["hello", 123, true], ["hello", false, 123])).toBe(false);
    expect(
      deepEquals(["hello", 123, true], ["hello", 123, true, "world"]),
    ).toBe(false);
  });
  it("should compare an object", () => {
    expect(
      deepEquals(
        { hello: "world", number: 123, bool: true },
        { hello: "world", number: 123, bool: true },
      ),
    ).toBe(true);
    expect(
      deepEquals(
        { hello: "world", number: 123, bool: true },
        { hello: "world", number: 123, bool: false },
      ),
    ).toBe(false);
    expect(
      deepEquals(
        { hello: "world", number: 123, bool: true },
        { hello: "world", number: 456, bool: true },
      ),
    ).toBe(false);
    expect(
      deepEquals(
        { hello: "world", number: 123, bool: true },
        { hello: "world", number: 123, bool: true, world: "hello" },
      ),
    ).toBe(false);
  });
  it("considers undefined properties equal to missing properties", () => {
    expect(deepEquals({ a: 3, b: 2, c: undefined }, { a: 3, b: 2 })).toBe(true);
    expect(
      deepEquals({ a: 3, b: 2, c: undefined }, { a: 3, b: 2, c: undefined }),
    ).toBe(true);
    expect(deepEquals({ a: 3, b: 2 }, { a: 3, b: 2, c: undefined })).toBe(true);
    expect(deepEquals({ a: 3, b: undefined }, { a: 3, c: undefined })).toBe(
      true,
    );
    expect(deepEquals({ a: 3, b: 2 }, { a: 3, b: 2, c: 4 })).toBe(false);
  });
  it("should compare a nested object", () => {
    expect(
      deepEquals(
        { a: 3, b: 2, c: { d: 4, e: 5 } },
        { a: 3, b: 2, c: { d: 4, e: 5 } },
      ),
    ).toBe(true);
    expect(
      deepEquals(
        { a: 3, b: 2, c: { d: 4, e: 5 } },
        { a: 3, b: 2, c: { d: 4, e: 6 } },
      ),
    ).toBe(false);
    expect(
      deepEquals(
        { a: 3, b: 2, c: { d: 4, e: 5 } },
        { a: 3, b: 2, c: { d: 4, e: 5, f: 6 } },
      ),
    ).toBe(false);
  });
  it("should compare a nested array", () => {
    expect(deepEquals([1, 2, [3, 4]], [1, 2, [3, 4]])).toBe(true);
    expect(deepEquals([1, 2, [3, 4]], [1, 2, [3, 5]])).toBe(false);
    expect(deepEquals([1, 2, [3, 4]], [1, 2, [3, 4, 5]])).toBe(false);
  });
  it("should compare dayjs objects", () => {
    expect(deepEquals(dayjs("2021-01-01"), dayjs("2021-01-01"))).toBe(true);
    expect(deepEquals(dayjs("2021-01-01"), dayjs("2021-01-02"))).toBe(false);
  });
  it("should return false for array compared to object", () => {
    expect(deepEquals([1, 2, 3], { 0: 1, 1: 2, 2: 3 })).toBe(false);
  });
  it("should return false for object compared to array", () => {
    expect(deepEquals({ 0: 1, 1: 2, 2: 3 }, [1, 2, 3])).toBe(false);
  });
});

describe("getDeepChanges", () => {
  it("should return created objects", () => {
    expect(getDeepChanges([], [{ id: undefined }])).toEqual({
      created: [{ id: undefined }],
      updated: [],
      deleted: [],
    });
  });
  it("should return updated objects", () => {
    expect(getDeepChanges([{ id: 1, a: 1 }], [{ id: 1, a: 2 }])).toEqual({
      created: [],
      updated: [{ id: 1, a: 2 }],
      deleted: [],
    });
  });
  it("should return deleted objects", () => {
    expect(getDeepChanges<{ id: number }>([{ id: 1 }], [])).toEqual({
      created: [],
      updated: [],
      deleted: [{ id: 1 }],
    });
  });
  it("should return multiple changes", () => {
    expect(
      getDeepChanges(
        [
          { id: 1, a: 1 },
          { id: 2, a: 2 },
        ],
        [{ id: 1, a: 2 }, { a: 3 }],
      ),
    ).toEqual({
      created: [{ a: 3 }],
      updated: [{ id: 1, a: 2 }],
      deleted: [{ id: 2, a: 2 }],
    });
  });
});
