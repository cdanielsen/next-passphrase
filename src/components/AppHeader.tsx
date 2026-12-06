import { useId, useRef, useState } from "react";
import { Link, NavLink } from "react-router";

import { useDismiss } from "../hooks/useDismiss";
import AppearanceMenu from "./AppearanceMenu";
import { CloseIcon, GitHubIcon, HelpIcon, LogoIcon, MenuIcon } from "./icons";
import styles from "./AppHeader.module.css";

export const REPO_URL = "https://github.com/cdanielsen/next-passphrase";

/** Phones' stand-in for the header's links, which leave no room for the wordmark. */
const HeaderMenu = () => {
  const [open, setOpen] = useState(false);
  const id = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useDismiss(open, setOpen, menuRef, buttonRef);

  const close = () => {
    setOpen(false);
  };

  return (
    <div ref={menuRef} className={styles.narrowOnly}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.iconLink}
        aria-label="Menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen(!open);
        }}
      >
        {open ? <CloseIcon size={22} /> : <MenuIcon />}
      </button>
      {open && (
        <ul id={id} className={`${styles.popover} ${styles.menuList}`}>
          <li>
            <NavLink to="/about" className={styles.panelLink} onClick={close}>
              <HelpIcon size={20} />
              How it works
            </NavLink>
          </li>
          <li>
            <a href={REPO_URL} className={styles.panelLink} onClick={close}>
              <GitHubIcon size={18} />
              Source on GitHub
            </a>
          </li>
        </ul>
      )}
    </div>
  );
};

const AppHeader = () => (
  <header className={styles.header}>
    <Link to="/" className={styles.brand}>
      <LogoIcon />
      <span className={styles.wordmark}>Next Passphrase</span>
    </Link>
    <nav aria-label="Main" className={styles.nav}>
      <NavLink
        to="/about"
        className={`${styles.iconLink} ${styles.wideOnly}`}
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
      <AppearanceMenu
        buttonClassName={styles.iconLink}
        panelClassName={styles.popover}
      />
      <HeaderMenu />
    </nav>
  </header>
);

export default AppHeader;
