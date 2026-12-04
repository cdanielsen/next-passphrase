import { useEffect } from "react";
import { Link, useLocation } from "react-router";

import Dice from "../components/Dice";
import { diceForWord } from "../lib/dice";
import { GUESSES_PER_SECOND_LABEL } from "../lib/crackTime";
import { entropyBits } from "../lib/passphrase";
import { EFF_LARGE_WORDLIST } from "../lib/wordlist";
import ui from "../styles/ui.module.css";
import styles from "./About.module.css";

const EXAMPLE_WORD = "otter";
const EXAMPLE_PASSPHRASE = "otter lilac canola nest bristle";

const bits = (words: number) => entropyBits(words).toFixed(1);

const TOPICS = [
  { id: "dice", label: "Dice" },
  { id: "words", label: "Why words" },
  { id: "crack", label: "Crack time" },
  { id: "privacy", label: "Privacy" },
] as const;

const PAGE_TITLE = "How it works · Next Passphrase";

/** The longer explanation behind the generator's claims, one topic each. */
const About = () => {
  const { hash } = useLocation();

  useEffect(() => {
    const previous = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previous;
    };
  }, []);

  // In-app links keep the old scroll position: start at the top, or at the
  // topic a link asked for (the browser looked for it before React rendered)
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    // Jump, rather than smooth-scroll across the page just left
    if (target) target.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [hash]);

  return (
    <article className={styles.page} aria-labelledby="about-title">
      <Link to="/" className={styles.back}>
        <span aria-hidden="true">←</span> Make a passphrase
      </Link>

      <header className={styles.intro}>
        <h1 id="about-title" className={styles.title}>
          How it works
        </h1>
        <p className={styles.lead}>
          Random words are easy to remember and hard to guess. Here’s how this
          app picks them, and what it does and doesn’t send anywhere.
        </p>
        <nav aria-label="Topics">
          <ul className={styles.topics}>
            {TOPICS.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} className={styles.topic}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <section id="dice" className={styles.step} aria-labelledby="dice-title">
        <p className={ui.eyebrow}>1 · The dice</p>
        <h2 id="dice-title" className={styles.stepTitle}>
          Five dice pick each word
        </h2>
        <p className={styles.text}>
          The <a href="https://www.eff.org/dice">EFF Large Wordlist</a> has{" "}
          {EFF_LARGE_WORDLIST.length.toLocaleString("en-US")} words, one for
          every roll of five dice. Your browser rolls them with a secure random
          number generator, and shows the roll beside each word.
        </p>
        <figure className={styles.visual}>
          <div className={styles.roll}>
            <Dice values={diceForWord(EXAMPLE_WORD) ?? []} />
            <span className={styles.arrow} aria-hidden="true">
              →
            </span>
            <span className={styles.word}>{EXAMPLE_WORD}</span>
          </div>
          <figcaption className="visually-hidden">
            {`The roll ${(diceForWord(EXAMPLE_WORD) ?? []).join(", ")} picks “${EXAMPLE_WORD}”.`}
          </figcaption>
        </figure>
      </section>

      <section id="words" className={styles.step} aria-labelledby="words-title">
        <p className={ui.eyebrow}>2 · Why words</p>
        <h2 id="words-title" className={styles.stepTitle}>
          Long beats clever
        </h2>
        <p className={styles.text}>
          Each word adds about <strong>{bits(1)} bits</strong> of randomness, so
          five words give {bits(5)}. A “clever” password like{" "}
          <code className={styles.code}>Tr0ub4dor&amp;3</code> has about 28, by{" "}
          <a href="https://xkcd.com/936/">xkcd’s count</a>, and is harder to
          remember.
        </p>
        <dl className={`${styles.visual} ${styles.compare}`}>
          <dt className={styles.code}>Tr0ub4dor&amp;3</dt>
          <dd>~28 bits</dd>
          <dt className={styles.code}>{EXAMPLE_PASSPHRASE}</dt>
          <dd className={styles.better}>{bits(5)} bits</dd>
        </dl>
      </section>

      <section id="crack" className={styles.step} aria-labelledby="crack-title">
        <p className={ui.eyebrow}>3 · Crack time</p>
        <h2 id="crack-title" className={styles.stepTitle}>
          Why {GUESSES_PER_SECOND_LABEL} guesses a second?
        </h2>
        <p className={styles.text}>
          It’s a worst case. Someone steals a site’s password database, the
          passwords were stored with a fast hash, and they guess offline on
          rented graphics cards. Guessing by logging in to a website is far
          slower, because sites limit attempts.
        </p>
      </section>

      <section
        id="privacy"
        className={styles.step}
        aria-labelledby="privacy-title"
      >
        <p className={ui.eyebrow}>4 · Privacy</p>
        <h2 id="privacy-title" className={styles.stepTitle}>
          What leaves your device
        </h2>
        <ul className={styles.facts}>
          <li className={styles.fact}>
            <span className={styles.badge} data-kind="local" aria-hidden="true">
              ✓
            </span>
            <p className={styles.text}>
              <strong>With the mnemonic off, nothing.</strong> Words are picked
              and shown in your browser, and the app works offline.
            </p>
          </li>
          <li className={styles.fact}>
            <span className={styles.badge} data-kind="ai" aria-hidden="true">
              AI
            </span>
            <p className={styles.text}>
              <strong>With it on, only your words</strong> go to this app’s
              server, which asks an AI provider to write the sentence.
            </p>
          </li>
        </ul>
      </section>
    </article>
  );
};

export default About;
