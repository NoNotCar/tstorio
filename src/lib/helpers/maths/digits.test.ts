import { getDigits, getHexDigits, fromDigits } from "./digits";

describe("getDigits", () => {
  it("gets digits", () => {
    expect([...getDigits(428)]).toEqual([4, 2, 8]);
  });

  it("works correctly on either side of digit transition", () => {
    expect([...getDigits(9999)]).toEqual([9, 9, 9, 9]);
    expect([...getDigits(10000)]).toEqual([1, 0, 0, 0, 0]);
  });

  it("works for single digits", () => {
    expect([...getDigits(5)]).toEqual([5]);
  });
});

describe("getHexDigits", () => {
  it("gets hex digits", () => {
    expect([...getHexDigits(0x4a9d3)]).toEqual([4, 10, 9, 13, 3]);
  });
});

describe("fromDigits", () => {
  it("recovers original number", () => {
    expect(fromDigits([4, 2, 6, 3])).toBe(4263);
  });
});
