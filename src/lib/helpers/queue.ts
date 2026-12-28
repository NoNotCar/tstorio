export class EndlessQueue<T> {
  private queue: T[] = [];
  private gen: () => T;

  constructor(f: (prev: T | undefined, idx: number) => T) {
    let last: T | undefined;
    let idx = 0;
    this.gen = () => {
      last = f(last, idx);
      idx++;
      return last;
    };
  }

  pop() {
    return this.queue.shift() ?? this.gen();
  }

  get(idx: number) {
    while (this.queue.length <= idx) {
      this.queue.push(this.gen());
    }
    return this.queue[idx];
  }

  get front() {
    return this.get(0);
  }
}
