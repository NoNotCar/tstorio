import { toCamelCase, capitaliseAll, trimCharacter } from "./strings";

describe("toCamelCase", () => {
  it("works for single words", () => {
    expect(toCamelCase("Big")).toBe("big");
    expect(toCamelCase("DOG")).toBe("dog");
  });

  it("works for multiple words", () => {
    expect(toCamelCase("Large Lad")).toBe("largeLad");
    expect(toCamelCase("Really BIG chap")).toBe("reallyBigChap");
  });
});

describe("capitaliseAll", () => {
  it("works for simple sentence", () => {
    expect(capitaliseAll("today it rained a lot")).toBe(
      "Today It Rained A Lot",
    );
  });

  it("works for sentence with complex grammar", () => {
    expect(
      capitaliseAll(
        "unfortunately, thomas (in other words, me), couldn't code this simple feature: capitalisation.",
      ),
    ).toBe(
      "Unfortunately, Thomas (In Other Words, Me), Couldn't Code This Simple Feature: Capitalisation.",
    );
  });
});

describe("trimCharacter", () => {
  it("removes characters from start", () => {
    expect(trimCharacter("-bob", "-", "start")).toBe("bob");
    expect(trimCharacter("--alex", "-", "start")).toBe("alex");
    expect(trimCharacter("callum-", "-", "start")).toBe("callum-");
  });

  it("removes characters from end", () => {
    expect(trimCharacter("bob-", "-", "end")).toBe("bob");
    expect(trimCharacter("alex--", "-", "end")).toBe("alex");
    expect(trimCharacter("-callum", "-", "end")).toBe("-callum");
  });

  it("removes characters from both ends", () => {
    expect(trimCharacter("-bob--", "-", "both")).toBe("bob");
    expect(trimCharacter("--alex---", "-", "both")).toBe("alex");
    expect(trimCharacter("callum-2", "-", "both")).toBe("callum-2");
  });
});
