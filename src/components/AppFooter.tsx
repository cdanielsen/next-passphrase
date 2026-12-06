import styles from "./AppFooter.module.css";

const AppFooter = () => (
  <footer className={styles.footer}>
    <span>
      Words from the <a href="https://www.eff.org/dice">EFF Large Wordlist</a>
    </span>
    <span>
      Inspired by <a href="https://xkcd.com/936/">xkcd 936</a>
    </span>
  </footer>
);

export default AppFooter;
