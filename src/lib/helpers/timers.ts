import type { Dayjs } from "dayjs";

import dayjs from "dayjs";

export type TimeState<K extends string | number | symbol> = {
  readonly currentPlayer: K;
  readonly timeout: Dayjs;
  readonly times: Record<K, number>;
  readonly increment?: number;
};

export const nextTurn = <K extends string | number | symbol>(
  state: TimeState<K>,
  toPlayNext: K,
  now?: Dayjs,
): TimeState<K> | undefined => {
  now ??= dayjs();
  if (now.isAfter(state.timeout)) {
    return undefined;
  }
  return {
    currentPlayer: toPlayNext,
    timeout: now.add(state.times[toPlayNext], "second"),
    times: {
      ...state.times,
      [state.currentPlayer]:
        state.timeout.diff(now) / 1000 + (state.increment ?? 0),
    },
  };
};

export const formatTimer = (time: number | Dayjs, now?: Dayjs): string => {
  if (dayjs.isDayjs(time)) {
    return formatTimer(time.diff(now) / 1000, now);
  }
  if (time <= 0) {
    return "TIME'S UP!";
  }
  if (time < 10) {
    return time.toFixed(1);
  }
  time = Math.floor(time);
  if (time < 60) {
    return time.toString();
  }
  const paddedSeconds = (time % 60).toString().padStart(2, "0");
  return `${Math.floor(time / 60)}:${paddedSeconds}`;
};

export const outOfTime = <K extends string | number | symbol>(
  state: TimeState<K>,
  player: K,
) =>
  state.currentPlayer === player
    ? state.timeout.isBefore(dayjs())
    : state.times[player] < 0;
