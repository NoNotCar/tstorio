import { run60fps } from "./framerate";

describe("run60fps", () => {
  it("runs at 60fps", () => {
    const tick = vi.fn();
    const tick60 = run60fps(tick);
    for (let t = 0; t < 500; t += 1000 / 60) {
      tick60(t);
    }
    expect(tick).toHaveBeenCalledTimes(30);
  });

  it("runs at 30fps", () => {
    const tick = vi.fn();
    const tick60 = run60fps(tick);
    for (let t = 0; t < 1000; t += 1000 / 30) {
      tick60(t);
    }
    tick.mockClear();
    for (let t = 1000; t < 1500; t += 1000 / 30) {
      tick60(t);
    }
    expect(tick).toHaveBeenCalledTimes(31);
  });

  it("runs at 90fps", () => {
    const tick = vi.fn();
    const tick60 = run60fps(tick);
    let t = 0;
    const frameTime = 1000 / 90;
    for (; t < 1000; t += frameTime) {
      tick60(t);
    }
    tick.mockClear();
    for (; t < 2000; t += frameTime) {
      tick60(t);
    }
    expect(tick).toHaveBeenCalledTimes(60);
  });

  it("runs at 120fps", () => {
    const tick = vi.fn();
    const tick60 = run60fps(tick);
    for (let t = 0; t < 500; t += 1000 / 120) {
      tick60(t);
    }
    expect(tick.mock.calls.length).toBeLessThan(60);
    expect(tick.mock.calls.length).toMatchInlineSnapshot(`30`);
  });
});
