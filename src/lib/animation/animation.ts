export interface IAnimation {
  /** Return true if the animation is finished */
  animate(delta: number): boolean | undefined;
}

export class AnimationGroup implements IAnimation {
  private completeCallbacks: (() => void)[] = [];

  constructor(private animations: IAnimation[] = []) {}

  get empty() {
    return !this.animations.length;
  }

  addAnimation(animation: IAnimation) {
    this.animations.push(animation);
  }

  addAnimations(animations: Iterable<IAnimation>) {
    this.animations.push(...animations);
  }

  animate(delta: number) {
    this.animations = this.animations.filter((a) => !a.animate(delta));
    if (this.empty) {
      for (const cb of this.completeCallbacks) {
        cb();
      }
      this.completeCallbacks = [];
      return true;
    }
    return false;
  }

  complete(): Promise<void> {
    if (this.empty) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      this.completeCallbacks.push(resolve);
    });
  }

  async play(animations: IAnimation | IAnimation[]) {
    if (Array.isArray(animations)) {
      this.addAnimations(animations);
    } else {
      this.addAnimation(animations);
    }
    await this.complete();
  }

  terminate() {
    for (const a of this.animations) {
      if (!a.animate(Infinity))
        throw new Error("Couldn't terminate an animation");
    }
    this.animations = [];
  }
}
export const AnimationPlayer = AnimationGroup;

export class AnimationChain implements IAnimation {
  private animations: IAnimation[] = [];

  constructor(animations?: IAnimation[]) {
    if (animations) this.addAnimations(animations);
  }

  addAnimation(animation: IAnimation) {
    this.animations = [animation, ...this.animations];
  }

  addAnimations(animations: IAnimation[]) {
    this.animations = [...animations.toReversed(), ...this.animations];
  }

  animate(delta: number): boolean | undefined {
    const last = this.animations.at(-1);
    if (last) {
      if (last.animate(delta)) {
        this.animations.pop();
      }
    }
    return !this.animations.length;
  }
}

class Delay implements IAnimation {
  private t = 0;

  constructor(
    private delayed: IAnimation,
    private delay: number,
  ) {}

  animate(delta: number): boolean | undefined {
    if (this.t >= this.delay) {
      return this.delayed.animate(delta);
    }
    this.t += delta;
    if (this.t >= this.delay) {
      return this.delayed.animate(this.t - this.delay);
    }
  }
}

export class AnimationCallback implements IAnimation {
  private t = 0;

  constructor(
    public delay: number,
    private cb: () => void,
  ) {}

  animate(delta: number): boolean | undefined {
    this.t += delta;
    if (this.t >= this.delay) {
      this.cb();
      return true;
    }
  }
}

export class InfiniteCallback implements IAnimation {
  private t = 0;

  constructor(
    public interval: number,
    private cb: () => void,
  ) {}

  animate(delta: number): boolean | undefined {
    if (delta === Infinity) return true;
    this.t += delta;
    while (this.t >= this.interval) {
      this.t -= this.interval;
      this.cb();
    }
  }
}

export class CallbackChain implements IAnimation {
  private t = 0;
  private progress = -1;

  constructor(
    private interval: number,
    private cbs: (() => void)[],
  ) {}

  animate(delta: number): boolean | undefined {
    const nt = this.t + delta;
    const toPlayUpTo = Math.ceil(nt / this.interval) - 2;
    for (let i = this.progress + 1; i <= toPlayUpTo; i++) {
      this.cbs[i]();
    }
    this.progress = toPlayUpTo;
    this.t = nt;
    return this.progress >= this.cbs.length - 1;
  }
}

export class GeneratorAnimation<T, R> implements IAnimation {
  private t = 0;
  private resolve?: (r: R) => void;
  private first = true;

  constructor(
    private generator: Generator<T, R, unknown>,
    private onYield: (t: T) => void,
    private interval: number,
    private options?: { instantFirst?: boolean },
  ) {}

  step() {
    const result = this.generator.next();
    if (result.done) {
      this.resolve?.(result.value);
      return true;
    }
    this.onYield?.(result.value);
    return false;
  }

  animate(delta: number): boolean | undefined {
    if (this.first && this.options?.instantFirst) {
      const stop = this.step();
      if (stop) return true;
      this.first = false;
    }
    this.t += delta;
    while (this.t > this.interval) {
      this.t -= this.interval;
      const stop = this.step();
      if (stop) return true;
    }
  }

  result() {
    return new Promise<R>((resolve) => (this.resolve = resolve));
  }
}

export const delayed = (toDelay: IAnimation, delay: number) =>
  delay > 0 ? new Delay(toDelay, delay) : toDelay;

class WithCallback implements IAnimation {
  constructor(
    private a: IAnimation,
    private cb: () => void,
  ) {}

  animate(delta: number): boolean | undefined {
    const res = this.a.animate(delta);
    if (res) {
      this.cb();
      return true;
    }
  }
}

export const withCallback = (a: IAnimation, callback: () => void) =>
  new WithCallback(a, callback);

class WithCallfront implements IAnimation {
  called = false;

  constructor(
    private a: IAnimation,
    private cf: () => void,
  ) {}

  animate(delta: number): boolean | undefined {
    if (!this.called) {
      this.cf();
      this.called = true;
    }
    return this.a.animate(delta);
  }
}

export const withCallfront = (a: IAnimation, callfront: () => void) =>
  new WithCallfront(a, callfront);

export const withLifecycle = ({
  animation,
  delay,
  onStart,
  onEnd,
}: {
  animation: IAnimation;
  delay?: number;
  onStart?: () => void;
  onEnd?: () => void;
}): IAnimation => {
  if (onEnd) {
    animation = withCallback(animation, onEnd);
  }
  if (onStart) {
    animation = withCallfront(animation, onStart);
  }
  if (delay) {
    animation = delayed(animation, delay);
  }
  return animation;
};
