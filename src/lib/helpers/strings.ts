export const capitalise = <S extends string>(word: S): Capitalize<S> =>
  (word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()) as Capitalize<S>;

export const capitaliseAll = (sentence: string) =>
  sentence.replaceAll(/[\w']+/g, (s) => capitalise(s));

export const prefixedWith = <const S extends string>(
  s: string,
  prefix: S,
): s is `${S}${string}` => s.startsWith(prefix);

export const toCamelCase = (input: string): string =>
  input
    .split(" ")
    .map((word, index) => {
      if (index === 0) {
        // First word remains lowercase
        return word.toLowerCase();
      }
      // Capitalise the first letter of subsequent words
      return capitalise(word);
    })
    .join("");

export const trimCharacter = (
  s: string,
  char: string,
  mode: "both" | "start" | "end" = "both",
): string => {
  const clen = char.length;
  while (mode !== "end" && s.startsWith(char)) {
    s = s.slice(clen);
  }
  while (mode !== "start" && s.endsWith(char)) {
    s = s.slice(0, -clen);
  }
  return s;
};

export const withOrdinal = (n: number) => {
  switch (n) {
    case 1:
      return "1st";
    case 2:
      return "2nd";
    case 3:
      return "3rd";
  }
  return n + "th";
};
