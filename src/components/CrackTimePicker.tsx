import { useId, type CSSProperties } from "react";
import { Link } from "react-router";

import { crackTimeLabel, GUESSES_PER_SECOND_LABEL } from "../lib/crackTime";
import { entropyBits, entropyStrength } from "../lib/passphrase";
import { MAX_WORDS, MIN_WORDS } from "../../shared/passphrase";
import ui from "../styles/ui.module.css";
import styles from "./CrackTimePicker.module.css";

const COUNTS = Array.from(
  { length: MAX_WORDS - MIN_WORDS + 1 },
  (_, i) => MIN_WORDS + i,
);

/** What each length is good for, keyed by word count. */
const VERDICTS: Record<number, string> = {
  3: "Too short. Add a word or two.",
  4: "Fine for low-stakes accounts.",
  5: "Strong enough for most accounts.",
  6: "Very strong. Good for a password manager's master password.",
};

/** Where `count` sits along the slider, from 0 to 1. */
const position = (count: number) =>
  (count - MIN_WORDS) / (MAX_WORDS - MIN_WORDS);

interface CrackTimePickerProps {
  wordCount: number;
  onWordCountChange: (wordCount: number) => void;
}

/** A slider for the word count, and how long that many words take to crack. */
const CrackTimePicker = ({
  wordCount,
  onWordCountChange,
}: CrackTimePickerProps) => {
  const id = useId();
  const strength = entropyStrength(entropyBits(wordCount));

  return (
    <section className={styles.section} aria-label="Length">
      <div>
        <label htmlFor={id} className={ui.eyebrow}>
          Number of words
        </label>
        <div
          className={styles.slider}
          style={{ "--position": position(wordCount) } as CSSProperties}
        >
          <input
            id={id}
            type="range"
            className={styles.range}
            min={MIN_WORDS}
            max={MAX_WORDS}
            step={1}
            value={wordCount}
            aria-valuetext={`${String(wordCount)} words`}
            onChange={(e) => {
              onWordCountChange(Number(e.target.value));
            }}
          />
          <div className={styles.ticks} aria-hidden="true">
            {COUNTS.map((count) => (
              <span
                key={count}
                className={styles.tick}
                data-current={count === wordCount || undefined}
                style={{ "--position": position(count) } as CSSProperties}
              >
                {count}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.explained}>
        <div className={styles.result} aria-live="polite">
          <p className={styles.sentence}>
            At {GUESSES_PER_SECOND_LABEL} guesses a second, these {wordCount}{" "}
            words take{" "}
            <strong className={styles.time}>{crackTimeLabel(wordCount)}</strong>{" "}
            to crack.
          </p>
          <p className={styles.verdict} data-strength={strength}>
            {VERDICTS[wordCount]}
          </p>
        </div>
        <Link to="/about#crack" className={ui.moreLink}>
          Why {GUESSES_PER_SECOND_LABEL}?<span aria-hidden="true"> →</span>
        </Link>
      </div>
    </section>
  );
};

export default CrackTimePicker;
