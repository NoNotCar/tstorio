import type { ISimpleObject } from "./copying";

import dayjs from "dayjs";

import { isSimpleObject, deepCopy } from "./copying";

describe("isSimpleObject", () => {
  it("should return true for a string", () => {
    expect(isSimpleObject("hello")).toBe(true);
  });
  it("should return true for a number", () => {
    expect(isSimpleObject(123)).toBe(true);
  });
  it("should return true for a boolean", () => {
    expect(isSimpleObject(true)).toBe(true);
  });
  it("should return true for an array", () => {
    expect(isSimpleObject(["hello", 123, true])).toBe(true);
  });
  it("should return true for an object", () => {
    expect(
      isSimpleObject({
        hello: "world",
        number: 123,
        bool: true,
        subobject: { simple: [true, "yes"] },
      }),
    ).toBe(true);
  });
  it("should return true for a Dayjs object", () => {
    expect(isSimpleObject(dayjs())).toBe(true);
  });

  class TestSimpleObject implements ISimpleObject {
    deepEquals(_other: ISimpleObject): boolean {
      return false;
    }

    deepCopy(): ISimpleObject {
      return this;
    }
  }
  it("should return true for an object implementing ISimpleObject", () => {
    expect(isSimpleObject(new TestSimpleObject())).toBe(true);
  });
  it("should return true for a proxied ISimpleObject", () => {
    expect(isSimpleObject(new Proxy(new TestSimpleObject(), {}))).toBe(true);
  });

  it("should not return true for a non-simple object", () => {
    expect(isSimpleObject(new Date())).toBe(false);
    expect(isSimpleObject(new Map())).toBe(false);
    expect(isSimpleObject(new Set())).toBe(false);
    expect(isSimpleObject(new Proxy(new Map(), {}))).toBe(false);
  });
});
describe("deepCopy", () => {
  it("should copy a string", () => {
    const toCopy = "hello";
    const result = deepCopy(toCopy);
    expect(result).toBe(toCopy);
  });
  it("should copy a number", () => {
    const toCopy = 123;
    const result = deepCopy(toCopy);
    expect(result).toBe(toCopy);
  });
  it("should copy a boolean", () => {
    const toCopy = true;
    const result = deepCopy(toCopy);
    expect(result).toBe(toCopy);
  });
  it("should copy an array", () => {
    const toCopy = ["hello", 123, true];
    const result = deepCopy(toCopy);
    expect(result).toEqual(toCopy);
    result.push("world");
    expect(result).not.toEqual(toCopy);
  });
  it("should copy an object", () => {
    const toCopy = { hello: "world", number: 123, bool: true };
    const result = deepCopy(toCopy);
    expect(result).toEqual(toCopy);
    result.number = 456;
    expect(result).not.toEqual(toCopy);
  });

  it("doesn't bother copying undefined entries", () => {
    const toCopy = { hello: "world", number: 123, bool: true, undefined };
    const result = deepCopy(toCopy);
    expect(Object.keys(result)).not.toContain("undefined");
    expect(result).toEqual(toCopy);
  });

  it("should copy a nested object", () => {
    const toCopy = {
      hello: "world",
      number: 123,
      bool: true,
      nested: { hello: "world", number: 123, bool: true },
    };
    const result = deepCopy(toCopy);
    expect(result).toEqual(toCopy);
    result.nested.number = 456;
    expect(result).not.toEqual(toCopy);
  });

  it("should copy a nested array", () => {
    const toCopy = {
      hello: "world",
      number: 123,
      bool: true,
      nested: ["hello", 123, true],
    };
    const result = deepCopy(toCopy);
    expect(result).toEqual(toCopy);
    result.nested.push("world");
    expect(result).not.toEqual(toCopy);
  });

  it("should not copy Dayjs since they're immutable", () => {
    const toCopy = dayjs();
    const result = deepCopy(toCopy);
    expect(result).toBe(toCopy);
  });
});
