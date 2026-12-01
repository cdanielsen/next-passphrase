import { Link } from "react-router";

import ThemeToggle from "./ThemeToggle";
import { GitHubIcon, LogoIcon } from "./icons";
import styles from "./AppHeader.module.css";

export const REPO_URL = "https://github.com/cdanielsen/next-long-pass";

const AppHeader = () => (
  <header className={styles.header}>
    <Link to="/" className={styles.brand}>
      <LogoIcon />
      <span className={styles.wordmark}>Next Passphrase</span>
    </Link>
    <nav aria-label="Main" className={styles.nav}>
      {/* A plain link: the section lives on the home page (see Root) */}
      <a href="/#how" className={styles.textLink}>
        How it works
      </a>
      <a
        href={REPO_URL}
        className={styles.iconLink}
        aria-label="Source code on GitHub"
      >
        <GitHubIcon size={20} />
      </a>
      <ThemeToggle className={styles.iconLink} />
    </nav>
  </header>
);

export default AppHeader;
