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

interface RollState {
  words: readonly string[];
  /** Rows that roll, in the order they settle. */
  roll: readonly number[];
  frame: number;
  lastFrame: number;
  rows: RollingWord[];
}

const settlesAt = (order: number) => LEAD_FRAMES + order * STAGGER_FRAMES;

const frameOf = (
  words: readonly string[],
  roll: readonly number[],
  frame: number,
): RollingWord[] =>
  words.map((word, i) => {
    const order = roll.indexOf(i);
    const rolling = order !== -1 && frame < settlesAt(order);
    return { shown: rolling ? randomListWord() : word, rolling };
  });

const start = (
  words: readonly string[],
  roll: readonly number[],
): RollState => {
  const lastFrame = roll.length === 0 ? 0 : settlesAt(roll.length - 1);
  const frame = prefersReducedMotion() ? lastFrame : 0;
  return { words, roll, frame, lastFrame, rows: frameOf(words, roll, frame) };
};

const allRows = (words: readonly string[]) => words.map((_, i) => i);

/**
 * Shuffles the `roll` rows (all of them by default) through random list
 * words, then settles them on `words` one after another, like dice coming to
 * rest. Other rows stay put. With reduced motion, the words show at once.
 *
 * The animation restarts whenever a new `words` array comes in, so pass the
 * same array between renders until the words change.
 */
export const useRollingWords = (
  words: readonly string[],
  roll: readonly number[] = allRows(words),
): RollingWord[] => {
  const [state, setState] = useState(() => start(words, roll));

  // New words: restart during render rather than flash the old frame
  let current = state;
  if (state.words !== words) {
    current = start(words, roll);
    setState(current);
  }

  useEffect(() => {
    if (state.frame >= state.lastFrame) return;
    const timeout = setTimeout(() => {
      const frame = state.frame + 1;
      setState({
        ...state,
        frame,
        rows: frameOf(state.words, state.roll, frame),
      });
    }, ROLL_FRAME_MS);
    return () => {
      clearTimeout(timeout);
    };
  }, [state]);

  return current.rows;
};
