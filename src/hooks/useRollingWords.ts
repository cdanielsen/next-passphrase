import { useEffect, useState } from "react";

import { EFF_LARGE_WORDLIST } from "../lib/wordlist";

/** Milliseconds between shuffle frames. */
export const ROLL_FRAME_MS = 55;
/** Frames the first rolling row shuffles before it settles. */
const LEAD_FRAMES = 3;
/** Extra frames each later row shuffles, so rows settle one after another. */
const STAGGER_FRAMES = 2;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Decoration only: the real words come from the CSPRNG in lib/passphrase
const randomListWord = () =>
  EFF_LARGE_WORDLIST[Math.floor(Math.random() * EFF_LARGE_WORDLIST.length)];

export interface RollingWord {
  /** What to show this frame: a random list word while rolling. */
  shown: string;
  rolling: boolean;
}

const settlesAt = (row: number, from: number) =>
  LEAD_FRAMES + (row - from) * STAGGER_FRAMES;

const frameOf = (
  words: readonly string[],
  from: number,
  frame: number,
): RollingWord[] =>
  words.map((word, i) => {
    const rolling = i >= from && frame < settlesAt(i, from);
    return { shown: rolling ? randomListWord() : word, rolling };
  });

/**
 * Shuffles rows `from` onward through random list words, then settles them
 * on `words` one after another, like dice coming to rest. Rows before `from`
 * stay put. With reduced motion, the words show at once.
 *
 * The animation runs once per mount: render the consumer with a `key` that
 * changes with the words to restart it.
 */
export const useRollingWords = (
  words: readonly string[],
  from = 0,
): RollingWord[] => {
  const lastFrame = settlesAt(words.length - 1, from);
  const [state, setState] = useState(() => {
    const frame = prefersReducedMotion() ? lastFrame : 0;
    return { frame, rows: frameOf(words, from, frame) };
  });

  useEffect(() => {
    if (state.frame >= lastFrame) return;
    const timeout = setTimeout(() => {
      const frame = state.frame + 1;
      setState({ frame, rows: frameOf(words, from, frame) });
    }, ROLL_FRAME_MS);
    return () => {
      clearTimeout(timeout);
    };
  }, [state.frame, lastFrame, words, from]);

  return state.rows;
};
