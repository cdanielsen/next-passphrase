import { describe, expect, it } from "vitest";

import { highlightWords } from "./highlight";

const marked = (sentence: string, words: string[]) =>
  highlightWords(sentence, words)
    .map((s) => (s.isWord ? `[${s.text}]` : s.text))
    .join("");

describe("highlightWords", () => {
  it("marks each word in order", () => {
    expect(
      marked("A canola farmer builds a nest, then starts to doze.", [
        "canola",
        "nest",
        "doze",
      ]),
    ).toBe("A [canola] farmer builds a [nest], then starts to [doze].");
  });

  it("keeps the sentence's own capitalization", () => {
    expect(marked("Canola fields at dawn.", ["canola"])).toBe(
      "[Canola] fields at dawn.",
    );
  });

  it("matches whole words only", () => {
    expect(marked("Nesting birds build a nest.", ["nest"])).toBe(
      "Nesting birds build a [nest].",
    );
  });

  it("matches hyphenated list words", () => {
    expect(marked("A t-shirt in the wash.", ["t-shirt"])).toBe(
      "A [t-shirt] in the wash.",
    );
  });

  it("skips a word the sentence leaves out and keeps the rest", () => {
    expect(marked("Icy wafer ground.", ["nest", "icy", "wafer"])).toBe(
      "[Icy] [wafer] ground.",
    );
  });

  it("returns the whole sentence when nothing matches", () => {
    expect(highlightWords("Hello there.", ["canola"])).toEqual([
      { text: "Hello there.", isWord: false },
    ]);
  });
});
