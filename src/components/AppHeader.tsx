import { Link, NavLink } from "react-router";

import ThemeToggle from "./ThemeToggle";
import { GitHubIcon, HelpIcon, LogoIcon } from "./icons";
import styles from "./AppHeader.module.css";

export const REPO_URL = "https://github.com/cdanielsen/next-passphrase";

const AppHeader = () => (
  <header className={styles.header}>
    <Link to="/" className={styles.brand}>
      <LogoIcon />
      <span className={styles.wordmark}>Next Passphrase</span>
    </Link>
    <nav aria-label="Main" className={styles.nav}>
      <NavLink
        to="/about"
        className={styles.iconLink}
        aria-label="How it works"
        title="How it works"
      >
        <HelpIcon />
      </NavLink>
      <a
        href={REPO_URL}
        className={`${styles.iconLink} ${styles.wideOnly}`}
        aria-label="Source code on GitHub"
      >
        <GitHubIcon size={20} />
      </a>
      <ThemeToggle className={styles.iconLink} />
    </nav>
  </header>
);

export default AppHeader;
