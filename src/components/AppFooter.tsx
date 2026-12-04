import { Link } from "react-router";

import { REPO_URL } from "./AppHeader";
import styles from "./AppFooter.module.css";

const AppFooter = () => (
  <footer className={styles.footer}>
    <span>
      Words from the <a href="https://www.eff.org/dice">EFF Large Wordlist</a>,{" "}
      <a href="https://creativecommons.org/licenses/by/3.0/us/">CC BY 3.0 US</a>
    </span>
    <span>
      Inspired by <a href="https://xkcd.com/936/">xkcd 936</a>
    </span>
    <Link to="/about">How it works</Link>
    <a href={REPO_URL}>Source on GitHub</a>
  </footer>
);

export default AppFooter;
