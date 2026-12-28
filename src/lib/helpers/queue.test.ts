import { EndlessQueue } from "./queue";

const getTestGen = () => {
  let i = 0;
  return () => {
    const r = i;
    i++;
    return r;
  };
};
describe("EndlessQueue", () => {
  it("returns items from generator function", () => {
    const queue = new EndlessQueue(getTestGen());
    expect(queue.pop()).toBe(0);
    expect(queue.pop()).toBe(1);
    expect(queue.pop()).toBe(2);
  });

  it("gets items consistently", () => {
    const queue = new EndlessQueue(getTestGen());
    expect(queue.get(2)).toBe(2);
    expect(queue.pop()).toBe(0);
    expect(queue.pop()).toBe(1);
    expect(queue.pop()).toBe(2);
    expect(queue.pop()).toBe(3);
    expect(queue.get(0)).toBe(4);
  });

  it("gets items using previous item", () => {
    const queue = new EndlessQueue<number>((prev) => (prev ?? 0) + 1);
    expect(queue.pop()).toBe(1);
    expect(queue.pop()).toBe(2);
    expect(queue.pop()).toBe(3);
    expect(queue.get(2)).toBe(6);
  });
});
