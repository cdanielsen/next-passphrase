import { crackTimeLabel } from "../lib/crackTime";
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

interface CrackTimePickerProps {
  wordCount: number;
  onWordCountChange: (wordCount: number) => void;
}

/** Picks the word count by showing how long each length takes to crack. */
const CrackTimePicker = ({
  wordCount,
  onWordCountChange,
}: CrackTimePickerProps) => (
  <section className={styles.section} aria-labelledby="crack-title">
    <h2 id="crack-title" className={ui.eyebrow}>
      How long to crack
    </h2>
    <div role="group" aria-label="Number of words" className={styles.options}>
      {COUNTS.map((count) => (
        <button
          key={count}
          type="button"
          className={styles.option}
          aria-pressed={count === wordCount}
          onClick={() => {
            onWordCountChange(count);
          }}
        >
          <span className={styles.count}>{`${String(count)} words`}</span>{" "}
          <span className={styles.time}>{crackTimeLabel(count)}</span>
        </button>
      ))}
    </div>
    <p className={styles.verdict} aria-live="polite">
      {VERDICTS[wordCount]}
    </p>
  </section>
);

export default CrackTimePicker;
