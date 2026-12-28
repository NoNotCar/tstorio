import { getInteger } from "./parsing";

describe("getInteger", () => {
  it("returns parsed integer", () => {
    expect(getInteger("3")).toBe(3);
    expect(getInteger("104")).toBe(104);
  });
  it("returns negative integer", () => {
    expect(getInteger("-401")).toBe(-401);
  });
  it("returns undefined for floats", () => {
    expect(getInteger("1.4")).toBeUndefined();
  });
  it("returns undefined for non-integers", () => {
    expect(getInteger("")).toBeUndefined();
    expect(getInteger("true")).toBeUndefined();
  });
});
