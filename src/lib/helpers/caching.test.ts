import { describe, expect, it, vi } from "vitest";

import { CachedList } from "./caching";

describe("CachedList", () => {
  it("does not generate until accessed", () => {
    const gen = vi.fn(function* () {
      yield 1;
      yield 2;
    });

    new CachedList(gen);

    expect(gen).not.toHaveBeenCalled();
  });

  it("generates only enough values for the requested index", () => {
    const produced: number[] = [];

    const list = new CachedList(function* () {
      produced.push(1);
      yield 1;

      produced.push(2);
      yield 2;

      produced.push(3);
      yield 3;
    });

    expect(list.get(1)).toBe(2);
    expect(produced).toEqual([1, 2]);

    expect(list.get(2)).toBe(3);
    expect(produced).toEqual([1, 2, 3]);
  });

  it("returns cached values without regenerating", () => {
    const produced: number[] = [];

    const list = new CachedList(function* () {
      produced.push(1);
      yield 1;

      produced.push(2);
      yield 2;
    });

    expect(list.get(1)).toBe(2);
    expect(produced).toEqual([1, 2]);

    expect(list.get(0)).toBe(1);
    expect(list.get(1)).toBe(2);

    expect(produced).toEqual([1, 2]);
  });

  it("returns undefined for indexes beyond the end", () => {
    const list = new CachedList(function* () {
      yield 1;
      yield 2;
    });

    expect(list.get(10)).toBeUndefined();
  });

  it("returns undefined for negative indexes", () => {
    const list = new CachedList(function* () {
      yield 1;
    });

    expect(list.get(-1)).toBeUndefined();
  });

  it("iterates all values", () => {
    const list = new CachedList(function* () {
      yield 1;
      yield 2;
      yield 3;
    });

    expect([...list]).toEqual([1, 2, 3]);
  });

  it("reuses cached values during iteration", () => {
    const produced: number[] = [];

    const list = new CachedList(function* () {
      produced.push(1);
      yield 1;

      produced.push(2);
      yield 2;

      produced.push(3);
      yield 3;
    });

    expect(list.get(1)).toBe(2);
    expect(produced).toEqual([1, 2]);

    expect([...list]).toEqual([1, 2, 3]);
    expect(produced).toEqual([1, 2, 3]);
  });

  it("supports multiple iterations without regenerating", () => {
    const gen = vi.fn(function* () {
      yield 1;
      yield 2;
    });

    const list = new CachedList(gen);

    expect([...list]).toEqual([1, 2]);
    expect([...list]).toEqual([1, 2]);

    expect(gen).toHaveBeenCalledTimes(1);
  });

  it("invalidates the cache and regenerates on next access", () => {
    const gen = vi.fn(function* () {
      yield 1;
      yield 2;
    });

    const list = new CachedList(gen);

    expect(list.get(0)).toBe(1);
    expect(gen).toHaveBeenCalledTimes(1);

    list.invalidate();

    expect(list.get(0)).toBe(1);
    expect(gen).toHaveBeenCalledTimes(2);
  });

  it("restarts iteration from the beginning after invalidation", () => {
    let generation = 0;

    const list = new CachedList(function* () {
      generation++;
      yield generation;
    });

    expect([...list]).toEqual([1]);

    list.invalidate();

    expect([...list]).toEqual([2]);
  });
});
