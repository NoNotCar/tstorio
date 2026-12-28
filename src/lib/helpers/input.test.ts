import { describe, it, expect, vi } from "vitest";

import { handleGestures } from "./input";
import { vector } from "./vectors";

const mouseEvt = (x: number, y: number, button = 0) => ({
  pageX: x,
  pageY: y,
  button,
  shiftKey: false,
});

const touch = (id: number, x: number, y: number) => ({
  identifier: id,
  pageX: x,
  pageY: y,
});

describe("handleGestures", () => {
  it("fires tap for a mouse click within maxTapDistance", () => {
    const tap = vi.fn();

    const gestures = handleGestures({ tap });

    gestures.onMouseDown(mouseEvt(10, 20));
    gestures.onMouseUp(mouseEvt(15, 22));

    expect(tap).toHaveBeenCalledTimes(1);
    expect(tap).toHaveBeenCalledWith(vector(15, 22));
  });

  it("fires drag for a mouse movement beyond maxTapDistance", () => {
    const drag = vi.fn();

    const gestures = handleGestures({ drag });

    gestures.onMouseDown(mouseEvt(0, 0));
    gestures.onMouseUp(mouseEvt(20, 0));

    expect(drag).toHaveBeenCalledTimes(1);
    expect(drag).toHaveBeenCalledWith(vector(0, 0), vector(20, 0));
  });

  it("emits dragDelta during mouse movement", () => {
    const dragDelta = vi.fn();

    const gestures = handleGestures({ dragDelta });

    gestures.onMouseDown(mouseEvt(10, 10));
    gestures.onMouseMove(mouseEvt(15, 12));
    gestures.onMouseMove(mouseEvt(18, 20));

    expect(dragDelta).toHaveBeenNthCalledWith(1, {
      pos: vector(15, 12),
      delta: vector(5, 2),
      shift: false,
    });

    expect(dragDelta).toHaveBeenNthCalledWith(2, {
      pos: vector(18, 20),
      delta: vector(3, 8),
      shift: false,
    });
  });

  it("fires startTap on mouse down", () => {
    const startTap = vi.fn();

    const gestures = handleGestures({ startTap });

    gestures.onMouseDown(mouseEvt(3, 4));

    expect(startTap).toHaveBeenCalledWith(vector(3, 4));
  });

  it("applies offset to coordinates", () => {
    const tap = vi.fn();

    const gestures = handleGestures({ tap }, () => vector(100, 50));

    gestures.onMouseDown(mouseEvt(120, 70));
    gestures.onMouseUp(mouseEvt(120, 70));

    expect(tap).toHaveBeenCalledWith(vector(20, 20));
  });

  it("fires tap for a touch with little movement", () => {
    const tap = vi.fn();

    const gestures = handleGestures({ tap });

    gestures.onTouchStart({
      changedTouches: [touch(1, 10, 10)],
    });

    gestures.onTouchEnd({
      changedTouches: [touch(1, 12, 12)],
    });

    expect(tap).toHaveBeenCalledTimes(1);
    expect(tap).toHaveBeenCalledWith(vector(12, 12));
  });

  it("fires drag for a touch moving beyond maxTapDistance", () => {
    const drag = vi.fn();

    const gestures = handleGestures({ drag });

    gestures.onTouchStart({
      changedTouches: [touch(1, 0, 0)],
    });

    gestures.onTouchEnd({
      changedTouches: [touch(1, 20, 0)],
    });

    expect(drag).toHaveBeenCalledWith(vector(0, 0), vector(20, 0));
  });

  it("emits dragDelta for single-finger touch movement", () => {
    const dragDelta = vi.fn();

    const gestures = handleGestures({ dragDelta });

    gestures.onTouchStart({
      changedTouches: [touch(1, 10, 10)],
    });

    gestures.onTouchMove({
      changedTouches: [touch(1, 15, 13)],
    });

    expect(dragDelta).toHaveBeenCalledWith({
      pos: vector(15, 13),
      delta: vector(5, 3),
      shift: false,
    });
  });

  it("emits panDelta for two-finger movement", () => {
    const panDelta = vi.fn();

    const gestures = handleGestures({ panDelta });

    gestures.onTouchStart({
      changedTouches: [touch(1, 0, 0)],
    });

    gestures.onTouchStart({
      changedTouches: [touch(2, 10, 0)],
    });

    gestures.onTouchMove({
      changedTouches: [touch(1, 10, 0), touch(2, 20, 0)],
    });

    expect(panDelta).toHaveBeenCalledWith({
      pos: vector(15, 0), // average of (10,0) and (20,0)
      delta: vector(10, 0),
      scale: 1,
      shift: false,
      wheel: false,
    });
  });

  it("emits panDelta for two-finger movement with scaling", () => {
    const panDelta = vi.fn();

    const gestures = handleGestures({ panDelta });

    gestures.onTouchStart({
      changedTouches: [touch(1, 0, 0)],
    });

    gestures.onTouchStart({
      changedTouches: [touch(2, 10, 0)],
    });

    gestures.onTouchMove({
      changedTouches: [touch(1, 10, 0), touch(2, 40, 0)],
    });

    expect(panDelta).toHaveBeenCalledWith({
      pos: vector(25, 0),
      delta: vector(20, 0),
      scale: 3,
      shift: false,
      wheel: false,
    });
  });

  it("emits panDelta with scaling and no movement", () => {
    const panDelta = vi.fn();

    const gestures = handleGestures({ panDelta });

    gestures.onTouchStart({ changedTouches: [touch(1, 0, 0)] });
    gestures.onTouchStart({ changedTouches: [touch(2, 10, 0)] });
    gestures.onTouchMove({
      changedTouches: [touch(1, -5, 0), touch(2, 15, 0)],
    });

    expect(panDelta).toHaveBeenCalledWith({
      pos: vector(5, 0),
      delta: vector(0, 0),
      scale: 2,
      shift: false,
      wheel: false,
    });
  });

  it("fires pan when a two-finger gesture ends", () => {
    const pan = vi.fn();

    const gestures = handleGestures({ pan });

    gestures.onTouchStart({
      changedTouches: [touch(1, 0, 0)],
    });

    gestures.onTouchStart({
      changedTouches: [touch(2, 10, 0)],
    });

    gestures.onTouchEnd({
      changedTouches: [touch(1, 20, 0), touch(2, 30, 0)],
    });

    expect(pan).toHaveBeenCalledWith(vector(0, 0), vector(25, 0));
  });

  it("ignores mouse events after touch interaction has started", () => {
    const tap = vi.fn();

    const gestures = handleGestures({ tap });

    gestures.onTouchStart({
      changedTouches: [touch(1, 0, 0)],
    });

    gestures.onMouseDown(mouseEvt(10, 10));
    gestures.onMouseUp(mouseEvt(10, 10));

    expect(tap).not.toHaveBeenCalled();
  });

  it("ignores non-left mouse buttons", () => {
    const tap = vi.fn();
    const startTap = vi.fn();

    const gestures = handleGestures({ tap, startTap });

    gestures.onMouseDown(mouseEvt(0, 0, 2));
    gestures.onMouseUp(mouseEvt(0, 0, 2));

    expect(startTap).not.toHaveBeenCalled();
    expect(tap).not.toHaveBeenCalled();
  });
});
