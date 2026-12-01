import { describe, expect, it } from "vitest";

import { diceForIndex, diceForWord } from "./dice";
import { EFF_LARGE_WORDLIST } from "./wordlist";

describe("dice", () => {
  it("maps the first and last list entries to 11111 and 66666", () => {
    expect(diceForIndex(0)).toEqual([1, 1, 1, 1, 1]);
    expect(diceForIndex(EFF_LARGE_WORDLIST.length - 1)).toEqual([
      6, 6, 6, 6, 6,
    ]);
  });

  it("matches the numbers EFF publishes beside each word", () => {
    expect(diceForWord("abacus")).toEqual([1, 1, 1, 1, 1]);
    expect(diceForWord("canola")).toEqual([1, 4, 5, 5, 6]);
    expect(diceForWord("zoom")).toEqual([6, 6, 6, 6, 6]);
  });

  it("returns null for words outside the list", () => {
    expect(diceForWord("Tr0ub4dor&3")).toBeNull();
  });
});
