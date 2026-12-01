export interface Segment {
  text: string;
  /** True when this segment is one of the passphrase words. */
  isWord: boolean;
}

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Splits `sentence` so each passphrase word (matched in order, as a whole
 * word, ignoring case) is its own segment. A word the sentence doesn't
 * contain is skipped, so an imperfect mnemonic still renders in full.
 */
export const highlightWords = (
  sentence: string,
  words: readonly string[],
): Segment[] => {
  const segments: Segment[] = [];
  let rest = sentence;

  for (const word of words) {
    const match = new RegExp(
      `(?<![\\w-])${escapeRegExp(word)}(?![\\w-])`,
      "i",
    ).exec(rest);
    if (!match) continue;
    if (match.index > 0) {
      segments.push({ text: rest.slice(0, match.index), isWord: false });
    }
    segments.push({ text: match[0], isWord: true });
    rest = rest.slice(match.index + match[0].length);
  }

  if (rest) segments.push({ text: rest, isWord: false });
  return segments;
};
