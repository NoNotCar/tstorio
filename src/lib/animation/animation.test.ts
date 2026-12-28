import { CallbackChain } from "./animation";

describe("CallbackChain", () => {
  it("calls callbacks in order", () => {
    const one = vi.fn();
    const two = vi.fn();
    const three = vi.fn();
    const four = vi.fn();
    const cbs = [one, two, three, four];
    const chain = new CallbackChain(0.5, cbs);
    expect(chain.animate(0.2)).toBe(false);
    expect(one).not.toBeCalled();
    expect(chain.animate(0.4)).toBe(false);
    expect(one).toBeCalled();
    expect(two).not.toBeCalled();
    expect(chain.animate(1.0)).toBe(false);
    expect(two).toBeCalled();
    expect(three).toBeCalled();
    expect(chain.animate(0.5)).toBe(true);
    expect(four).toBeCalled();
    for (const cb of cbs) {
      expect(cb).toHaveBeenCalledOnce();
    }
  });
});
