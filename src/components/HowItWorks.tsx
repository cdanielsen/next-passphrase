import ui from "../styles/ui.module.css";
import styles from "./HowItWorks.module.css";

const HowItWorks = () => (
  <section id="how" className={styles.section} aria-labelledby="how-title">
    <h2 id="how-title" className={ui.eyebrow}>
      How it works
    </h2>
    <div className={styles.cards}>
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Five dice per word</h3>
        <p className={styles.cardText}>
          Each word is one of 7,776 on the EFF list, which was made for picking
          words with five dice. Your browser does the same with a secure random
          number generator, and the dice show the roll each word matches.
        </p>
      </div>
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Why words beat symbols</h3>
        <p className={styles.cardText}>
          Each word adds about 12.9 bits of randomness. Five words is 64.6 bits,
          far more than <code className={styles.code}>Tr0ub4dor&amp;3</code>,
          and you can picture them.{" "}
          <a href="https://xkcd.com/936/">xkcd explains it</a>.
        </p>
      </div>
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>What leaves your device</h3>
        <p className={styles.cardText}>
          Nothing, until you turn on a mnemonic. Then only your words go to an
          AI provider, to write the sentence.
        </p>
      </div>
    </div>
  </section>
);

export default HowItWorks;
