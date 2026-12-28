export class AbortError extends Error {}

export class Aborter {
  private startTime = performance.now();
  private lastLog?: number;

  // max time in milliSeconds
  constructor(public readonly maxTime: number) {}

  check() {
    const delta = performance.now() - this.startTime;
    if (delta > this.maxTime) {
      throw new AbortError();
    }
  }

  logProgress(accomplishment: string) {
    const ll = this.lastLog ?? this.startTime;
    const now = performance.now();
    const time = now - ll;
    this.lastLog = now;
    // eslint-disable-next-line no-console
    console.log(`${accomplishment} in ${time.toFixed(3)}ms`);
  }
}
