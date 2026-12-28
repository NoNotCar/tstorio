import dayjs from "dayjs";

import { formatTimer, nextTurn } from "./timers";

describe("nextTurn", () => {
  it("switches turn", () => {
    const nextState = nextTurn(
      {
        currentPlayer: "a",
        timeout: dayjs("2024-12-25T00:00:10"),
        times: {
          a: 0,
          b: 10,
        },
      },
      "b",
      dayjs("2024-12-25T00:00:05"),
    );

    expect(nextState).toBeDefined();
    expect(nextState?.currentPlayer).toBe("b");
    expect(nextState?.timeout.isSame(dayjs("2024-12-25T00:00:15"))).toBe(true);
    expect(nextState?.times.a).toBe(5);
  });

  it("returns undefined if timeout occurred", () => {
    expect(
      nextTurn(
        {
          currentPlayer: "a",
          timeout: dayjs("2024-12-25T00:00:03"),
          times: {
            a: 0,
            b: 10,
          },
        },
        "b",
        dayjs("2024-12-25T00:00:05"),
      ),
    ).toBeUndefined();
  });
});

describe("formatTimer", () => {
  it("formats last 10 seconds", () => {
    expect(formatTimer(9.81)).toBe("9.8");
  });
  it("formats last 60 seconds", () => {
    expect(formatTimer(45.2)).toBe("45");
  });
  it("formats minutes and seconds", () => {
    expect(formatTimer(150)).toBe("2:30");
    expect(formatTimer(121)).toBe("2:01");
  });
});
