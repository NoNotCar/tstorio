export const run60fps = <A extends unknown[]>(tick: (...args: A) => void) => {
  let lastTime: number | undefined;
  let accumulator = 0;

  return (time: number, ...args: A) => {
    if (lastTime === undefined) {
      lastTime = time;
      tick(...args);
      return;
    }

    accumulator += time - lastTime;
    lastTime = time;

    const interval = 1000 / 60;

    while (accumulator >= interval) {
      tick(...args);
      accumulator -= interval;
    }
  };
};
