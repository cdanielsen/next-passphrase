import { EFF_LARGE_WORDLIST } from "./wordlist";

/**
 * Worst case: a stolen, weakly hashed password database attacked offline.
 * Online guessing is far slower because sites throttle it.
 */
export const GUESSES_PER_SECOND = 1e11;

/** The rate in words, for copy: "100 billion". */
export const GUESSES_PER_SECOND_LABEL = `${(GUESSES_PER_SECOND / 1e9).toLocaleString("en-US")} billion`;

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const YEAR = 365.25 * DAY;

/** Seconds to try every combination of `wordCount` words. */
export const crackSeconds = (
  wordCount: number,
  poolSize: number = EFF_LARGE_WORDLIST.length,
): number => poolSize ** wordCount / GUESSES_PER_SECOND;

/** Round to two significant figures so big numbers read as estimates. */
const roughly = (value: number): number => {
  if (value < 10) return Math.round(value);
  const magnitude = 10 ** (Math.floor(Math.log10(value)) - 1);
  return Math.round(value / magnitude) * magnitude;
};

const plural = (value: number, unit: string) =>
  `${value.toLocaleString("en-US")} ${unit}${value === 1 ? "" : "s"}`;

/** A rough, human duration: "5 seconds", "10 hours", "70,000 years". */
export const formatDuration = (seconds: number): string => {
  if (seconds < MINUTE) return plural(Math.max(1, roughly(seconds)), "second");
  if (seconds < 2 * HOUR) return plural(roughly(seconds / MINUTE), "minute");
  if (seconds < 2 * DAY) return plural(roughly(seconds / HOUR), "hour");
  if (seconds < YEAR) return plural(roughly(seconds / DAY), "day");
  return plural(roughly(seconds / YEAR), "year");
};

export const crackTimeLabel = (wordCount: number): string =>
  formatDuration(crackSeconds(wordCount));
