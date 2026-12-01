import CopyButton from "./CopyButton";
import MnemonicErrorAlert from "./MnemonicErrorAlert";
import { RefreshIcon } from "./icons";
import {
  MNEMONIC_CHOICES,
  MNEMONIC_CHOICE_LABELS,
  type MnemonicChoice,
} from "./mnemonicModes";
import { highlightWords } from "../lib/highlight";
import ui from "../styles/ui.module.css";
import styles from "./MnemonicPanel.module.css";

interface MnemonicPanelProps {
  choice: MnemonicChoice;
  onChoiceChange: (choice: MnemonicChoice) => void;
  /** The passphrase words, highlighted where the mnemonic uses them. */
  words: readonly string[];
  mnemonic: string | null;
  error: Error | null;
  isLoading: boolean;
  /** Waiting for the user to stop re-rolling before requesting. */
  isPending: boolean;
  onNewMnemonic: () => void;
}

const MnemonicPanel = ({
  choice,
  onChoiceChange,
  words,
  mnemonic,
  error,
  isLoading,
  isPending,
  onNewMnemonic,
}: MnemonicPanelProps) => {
  const isOn = choice !== "off";

  const status = isPending
    ? "Writing one once you stop rolling…"
    : isLoading
      ? "Writing…"
      : null;

  return (
    <section className={styles.section} aria-labelledby="mnemonic-title">
      <div className={styles.header}>
        <h2 id="mnemonic-title" className={styles.title}>
          Make it stick
        </h2>
        <p className={styles.intro}>
          Generate a memorable sentence from your words with AI. Turn it off to
          keep everything on your device.
        </p>
      </div>

      <fieldset className={styles.modes}>
        <legend className="visually-hidden">Mnemonic style</legend>
        {MNEMONIC_CHOICES.map((value) => (
          <label key={value} className={styles.option}>
            <input
              type="radio"
              name="mnemonic-choice"
              value={value}
              checked={choice === value}
              onChange={() => {
                onChoiceChange(value);
              }}
              className={styles.radio}
            />
            <span className={styles.optionText}>
              {MNEMONIC_CHOICE_LABELS[value]}
            </span>
          </label>
        ))}
      </fieldset>

      {isOn && (
        <div className={styles.body}>
          <div aria-live="polite">
            {status && <p className={styles.status}>{status}</p>}
          </div>
          {error && <MnemonicErrorAlert error={error} />}
          {mnemonic && (
            <blockquote className={styles.mnemonic}>
              {highlightWords(mnemonic, words).map((segment, i) =>
                segment.isWord ? (
                  // Segments never reorder, so position is a stable key
                  // eslint-disable-next-line @eslint-react/no-array-index-key
                  <mark key={i} className={styles.mark}>
                    {segment.text}
                  </mark>
                ) : (
                  // eslint-disable-next-line @eslint-react/no-array-index-key
                  <span key={i}>{segment.text}</span>
                ),
              )}
            </blockquote>
          )}
          <div className={ui.buttonRow}>
            <CopyButton
              textToCopy={mnemonic ?? ""}
              label="Copy sentence"
              disabled={!mnemonic}
            />
            <button
              type="button"
              className={ui.outline}
              onClick={onNewMnemonic}
              disabled={isLoading || isPending}
            >
              <RefreshIcon />
              Write another
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default MnemonicPanel;
