import type { IVector, Vector } from "./vectors";

import { vector } from "./vectors";

const kbMap = new Map<string, Vector>([
  ["KeyW", vector(0, -1)],
  ["KeyA", vector(-1, 0)],
  ["KeyS", vector(0, 1)],
  ["KeyD", vector(1, 0)],
  ["ArrowUp", vector(0, -1)],
  ["ArrowLeft", vector(-1, 0)],
  ["ArrowDown", vector(0, 1)],
  ["ArrowRight", vector(1, 0)],
]);

export const hasTouch =
  typeof window !== "undefined" &&
  ("maxTouchPoints" in navigator
    ? navigator.maxTouchPoints > 0
    : window.matchMedia("(pointer: coarse)").matches ||
      "ontouchstart" in window);

export const getVector = (kbe: KeyboardEvent) => kbMap.get(kbe.code);
export const getNum = (kbe: KeyboardEvent): number | undefined => {
  const num = parseInt(kbe.key);
  if (!isNaN(num)) {
    return num;
  }
};
const deleteCodes = new Set(["Delete", "Backspace"]);
export const isDelete = (kbe: KeyboardEvent) => deleteCodes.has(kbe.code);

export const usePressedVector = (
  update: (v: Vector) => void,
  options?: { diag?: boolean; map?: Map<string, Vector> },
) => {
  const pressed = new Map<string, boolean>();
  const currentMap = options?.map ?? kbMap;

  const updateResult = () => {
    let result = vector(0, 0);
    for (const [key, p] of pressed.entries()) {
      const v = currentMap.get(key);
      if (v && p) {
        result = result.add(v);
        if (options?.diag === false) {
          break;
        }
      }
    }
    update(result);
  };
  const onKeyDown = ({ code }: KeyboardEvent) => {
    if (currentMap.has(code)) {
      pressed.set(code, true);
      updateResult();
    }
  };
  const onKeyUp = ({ code }: KeyboardEvent) => {
    if (currentMap.has(code)) {
      pressed.set(code, false);
      updateResult();
    }
  };

  return { onKeyDown, onKeyUp };
};

type TouchEventHandlers = {
  startTap(pos: Vector): void;
  tap(pos: Vector): void;
  drag(from: Vector, to: Vector): void;
  dragDelta(info: { pos: Vector; delta: Vector; shift: boolean }): void;
  pan(from: Vector, to: Vector): void;
  panDelta(info: {
    pos: Vector;
    delta: Vector;
    scale: number;
    wheel: boolean;
  }): void;
  inputEnd(): void;
  updateTouches(touches: Vector[]): void;
};

type TouchInfo = { id: number; origin: Vector; last: Vector };
type MinMouseEvent = Pick<
  MouseEvent,
  "pageX" | "pageY" | "button" | "shiftKey"
>;
type MinTouch = Pick<Touch, "pageX" | "pageY" | "identifier">;
type MinTouchEvent = {
  changedTouches: Iterable<MinTouch>;
  targetTouches?: Iterable<MinTouch>;
};

export const handleGestures = (
  handlers: Partial<TouchEventHandlers>,
  offset?: () => IVector,
  maxTapDistance = 10,
) => {
  let mouse: Omit<TouchInfo, "id"> | undefined;
  let touched = false;
  type EventWithPosition = { pageX: number; pageY: number };
  const convert = (target: EventWithPosition) =>
    vector(target.pageX, target.pageY);

  const normalise = offset
    ? (target: EventWithPosition) => convert(target).sub(offset())
    : convert;
  const updateTouches = (t: MinTouchEvent) => {
    touched = true;
    const touches: Vector[] = [];
    for (const touch of t.targetTouches ?? []) {
      touches.push(normalise(touch));
    }
    handlers.updateTouches?.(touches);
  };

  const onMouseDown = (evt: MinMouseEvent) => {
    if (touched) return;
    if (evt.button === 0) {
      const pos = normalise(evt);
      handlers.startTap?.(pos);
      handlers.updateTouches?.([pos]);
      mouse = { origin: pos, last: pos };
    }
  };

  const onMouseMove = (evt: MinMouseEvent) => {
    if (touched) return;
    if (evt.button === 0 && mouse) {
      const pos = normalise(evt);
      handlers.dragDelta?.({
        pos,
        delta: pos.sub(mouse.last),
        shift: evt.shiftKey,
      });
      handlers.updateTouches?.([pos]);
      mouse.last = pos;
    }
  };

  const onMouseUp = (evt: MinMouseEvent) => {
    if (touched) return;
    if (evt.button === 0 && mouse) {
      const pos = normalise(evt);
      handlers.dragDelta?.({
        pos,
        delta: pos.sub(mouse.last),
        shift: evt.shiftKey,
      });
      const delta = pos.sub(mouse.origin);
      if (delta.length > maxTapDistance) {
        handlers.drag?.(mouse.origin, pos);
      } else {
        handlers.tap?.(pos);
      }
      mouse = undefined;
      handlers.inputEnd?.();
      handlers.updateTouches?.([]);
    }
  };

  const WHEEL_TO_SCALE = 1 / 1000;
  const onWheel = (
    evt: Pick<WheelEvent, "pageX" | "pageY" | "deltaY" | "preventDefault">,
  ) => {
    if (!evt.deltaY || !handlers.panDelta) return;
    const pos = normalise(evt);
    handlers.panDelta({
      pos,
      delta: vector(0, 0),
      scale: 1 - evt.deltaY * WHEEL_TO_SCALE,
      wheel: true,
    });
    evt.preventDefault();
  };

  let firstTouch: TouchInfo | undefined;
  let secondTouch: TouchInfo | undefined;

  const average = (p1: Vector | undefined, p2: Vector | undefined) => {
    if (p1 && p2) {
      return p1.add(p2).div(2);
    }
    return p1 || p2;
  };

  const averagePos = (type: "origin" | "last") =>
    average(firstTouch?.[type], secondTouch?.[type]);
  const posLength = (type: "origin" | "last") => {
    if (!(firstTouch?.[type] && secondTouch?.[type])) return undefined;
    return secondTouch[type].l2(firstTouch[type]);
  };

  const onTouchStart = (evt: MinTouchEvent) => {
    updateTouches(evt);
    for (const touch of evt.changedTouches) {
      const pos = normalise(touch);
      if (!firstTouch && secondTouch?.id !== touch.identifier) {
        firstTouch = { id: touch.identifier, origin: pos, last: pos };
        handlers.startTap?.(pos);
      } else if (!secondTouch && firstTouch?.id !== touch.identifier) {
        secondTouch = { id: touch.identifier, origin: pos, last: pos };
      }
    }
  };

  const onTouchMove = (evt: MinTouchEvent) => {
    updateTouches(evt);
    const from = averagePos("last");
    const startLength = posLength("last");
    if (!from) return;
    for (const touch of evt.changedTouches) {
      const pos = normalise(touch);
      if (touch.identifier === firstTouch?.id) {
        firstTouch.last = pos;
      } else if (touch.identifier === secondTouch?.id) {
        secondTouch.last = pos;
      }
    }
    const to = averagePos("last");
    if (!to) return;
    const delta = to.sub(from);
    const base = { pos: to, delta, shift: false };
    if (secondTouch) {
      const endLength = posLength("last");
      handlers.panDelta?.({
        ...base,
        scale: startLength && endLength ? endLength / startLength : 1,
        wheel: false,
      });
    } else {
      handlers.dragDelta?.(base);
    }
  };

  const onTouchEnd = (evt: MinTouchEvent) => {
    updateTouches(evt);
    const from = averagePos("last");
    const startLength = posLength("last");
    if (!from) return;
    let ended = false;
    for (const touch of evt.changedTouches) {
      if (touch.identifier === firstTouch?.id) {
        firstTouch.last = normalise(touch);
        ended = true;
      } else if (touch.identifier === secondTouch?.id) {
        secondTouch.last = normalise(touch);
        ended = true;
      }
    }
    if (!ended) return;
    const to = averagePos("last");
    const delta = to?.sub(from);
    if (delta?.length || (secondTouch && delta)) {
      const base = { pos: to!, delta, shift: false };
      if (secondTouch) {
        const endLength = posLength("last");
        handlers.panDelta?.({
          ...base,
          scale: startLength && endLength ? endLength / startLength : 1,
          wheel: false,
        });
      } else {
        handlers.dragDelta?.(base);
      }
    }
    if (to) {
      const fullDelta = to.sub(firstTouch!.origin);
      if (secondTouch) {
        handlers.pan?.(firstTouch!.origin, to);
      } else if (fullDelta.length > maxTapDistance) {
        handlers.drag?.(firstTouch!.origin, to);
      } else {
        handlers.tap?.(to);
      }
    }

    firstTouch = undefined;
    secondTouch = undefined;
    handlers.inputEnd?.();
  };

  return {
    onMouseDown,
    onMouseMove,
    onMouseUp,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onWheel,
  };
};

export const useTouchStick = (
  update: (stick: Vector | undefined) => void,
  max = 50,
) => {
  let cum: Vector | undefined;
  const u = () => {
    const d = Math.max(max, cum?.l2() ?? 0);
    update(cum?.div(d));
  };
  return handleGestures({
    dragDelta({ delta }) {
      cum = cum?.add(delta) ?? delta;
      u();
    },
    drag() {
      cum = undefined;
      u();
    },
    tap() {
      cum = undefined;
      u();
    },
  });
};
