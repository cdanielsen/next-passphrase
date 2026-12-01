import Dice from "./Dice";
import { useRollingWords } from "../hooks/useRollingWords";
import { DICE_PER_WORD, diceForWord } from "../lib/dice";
import styles from "./WordList.module.css";

interface WordListProps {
  words: readonly string[];
  /** Rows from this index on roll in; earlier rows stay put. */
  rollFrom: number;
  /** Accessible name for the list. */
  label: string;
  /** Briefly outline the card, e.g. after copying. */
  flash?: boolean;
}

const BLANK_DICE = Array.from({ length: DICE_PER_WORD }, () => 1);

const RollingRows = ({ words, rollFrom }: Omit<WordListProps, "label">) => {
  const rows = useRollingWords(words, rollFrom);

  return rows.map(({ shown, rolling }, i) => (
    <li key={`${String(i)}-${words[i]}`} className={styles.item}>
      <Dice values={diceForWord(shown) ?? BLANK_DICE} />
      <span className={styles.word} data-rolling={rolling || undefined}>
        {/* Screen readers get the real word, never the shuffle */}
        <span className="visually-hidden">{words[i]}</span>
        <span aria-hidden="true">{shown}</span>
      </span>
    </li>
  ));
};

/** The passphrase as a card of words, each beside the dice roll it matches. */
const WordList = ({ words, rollFrom, label, flash }: WordListProps) => (
  <ol
    className={styles.list}
    aria-label={label}
    data-flash={flash ? true : undefined}
  >
    {/* key restarts the roll for each new set of words */}
    <RollingRows key={words.join(" ")} words={words} rollFrom={rollFrom} />
  </ol>
);

export default WordList;
