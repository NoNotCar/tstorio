import { Counter } from "./maps";
import { Distribution, RNG } from "./random";

describe("RNG", () => {
  describe("biasedChoice", () => {
    it("respects probability distribution", () => {
      const results = new Counter<string>();
      const rng = new RNG("rng");
      const distribution = new Distribution([
        ["a", 2],
        ["b", 3],
        ["c", 5],
      ]);
      for (let i = 0; i < 100; i++) {
        results.inc(rng.biasedChoice(distribution));
      }
      expect([...results.entries()]).toEqual([
        ["c", 46],
        ["b", 34],
        ["a", 20],
      ]);
    });
  });
});
