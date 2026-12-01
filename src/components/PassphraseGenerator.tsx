import { useState } from "react";

import CopyButton from "./CopyButton";
import CrackTimePicker from "./CrackTimePicker";
import MnemonicPanel from "./MnemonicPanel";
import WordList from "./WordList";
import { DieIcon } from "./icons";
import { DEFAULT_MNEMONIC_CHOICE, type MnemonicChoice } from "./mnemonicModes";
import { useMnemonic } from "../clients/mnemonic";
import { useDebouncedCallback } from "../hooks/useDebouncedCallback";
import { generatePassphrase } from "../lib/passphrase";
import { DEFAULT_WORDS } from "../../shared/passphrase";
import type { AiMode } from "../../shared/api";
import ui from "../styles/ui.module.css";
import styles from "./PassphraseGenerator.module.css";

/**
 * People often re-roll several times before settling on words they like, so
 * wait for a pause before paying for a mnemonic.
 */
export const MNEMONIC_DEBOUNCE_MS = 1000;

const newWords = (count: number) => generatePassphrase(count).split(" ");

interface Words {
  list: string[];
  /** Index of the first freshly rolled word, for the roll animation. */
  rollFrom: number;
}

const PassphraseGenerator = () => {
  const [words, setWords] = useState<Words>(() => ({
    list: newWords(DEFAULT_WORDS),
    rollFrom: 0,
  }));
  const [choice, setChoice] = useState<MnemonicChoice>(DEFAULT_MNEMONIC_CHOICE);
  const [copied, setCopied] = useState(false);

  const passphrase = words.list.join(" ");

  const { mnemonic, error, isLoading, generate, reset } = useMnemonic();
  const debounced = useDebouncedCallback((phrase: string, mode: AiMode) => {
    void generate(phrase, mode);
  }, MNEMONIC_DEBOUNCE_MS);

  const showWords = (next: Words) => {
    setWords(next);
    if (choice !== "off") {
      reset();
      debounced.run(next.list.join(" "), choice);
    }
  };

  const roll = () => {
    showWords({ list: newWords(words.list.length), rollFrom: 0 });
  };

  /**
   * Adding words keeps the current ones and rolls only the new rows;
   * removing drops words from the end. Either way every word stays an
   * independent random pick, so the strength shown still holds.
   */
  const changeWordCount = (count: number) => {
    const current = words.list;
    if (count === current.length) return;
    showWords(
      count > current.length
        ? {
            list: [...current, ...newWords(count - current.length)],
            rollFrom: current.length,
          }
        : { list: current.slice(0, count), rollFrom: count },
    );
  };

  const changeChoice = (next: MnemonicChoice) => {
    setChoice(next);
    debounced.cancel();
    if (next === "off") {
      reset();
    } else {
      void generate(passphrase, next);
    }
  };

  const newMnemonic = () => {
    if (choice === "off") return;
    debounced.cancel();
    void generate(passphrase, choice);
  };

  return (
    <div className={styles.layout}>
      <section className={styles.words} aria-label="Your passphrase">
        <WordList
          words={words.list}
          rollFrom={words.rollFrom}
          label="Your passphrase"
          flash={copied}
        />
        <div className={ui.buttonRow}>
          <CopyButton
            variant="primary"
            textToCopy={passphrase}
            ariaLabel="Copy passphrase"
            onCopiedChange={setCopied}
          />
          <button type="button" className={ui.outline} onClick={roll}>
            <DieIcon />
            Roll again
          </button>
        </div>
      </section>

      <CrackTimePicker
        wordCount={words.list.length}
        onWordCountChange={changeWordCount}
      />

      <MnemonicPanel
        choice={choice}
        onChoiceChange={changeChoice}
        words={words.list}
        mnemonic={mnemonic}
        error={error}
        isLoading={isLoading}
        isPending={debounced.isPending}
        onNewMnemonic={newMnemonic}
      />
    </div>
  );
};

export default PassphraseGenerator;
