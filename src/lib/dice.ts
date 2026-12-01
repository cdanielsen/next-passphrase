import { EFF_LARGE_WORDLIST } from "./wordlist";

/** Dice per word: the EFF list has 6^5 = 7,776 entries. */
export const DICE_PER_WORD = 5;

/**
 * The five dice rolls (each 1-6) that pick the word at `index` in the EFF
 * list, i.e. the number EFF prints beside it: index 0 is 11111, the last is
 * 66666. The app picks words with a CSPRNG, not dice; this only shows the
 * roll each word corresponds to.
 */
export const diceForIndex = (index: number): number[] => {
  const dice: number[] = [];
  let rest = index;
  for (let i = 0; i < DICE_PER_WORD; i++) {
    dice.unshift((rest % 6) + 1);
    rest = Math.floor(rest / 6);
  }
  return dice;
};

const INDEX_BY_WORD = new Map(EFF_LARGE_WORDLIST.map((word, i) => [word, i]));

/** The dice for a word from the EFF list, or null for any other word. */
export const diceForWord = (word: string): number[] | null => {
  const index = INDEX_BY_WORD.get(word);
  return index === undefined ? null : diceForIndex(index);
};
