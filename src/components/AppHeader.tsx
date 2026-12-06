import { useEffect, useId, useRef, useState } from "react";
import { Link, NavLink } from "react-router";

import ThemeToggle from "./ThemeToggle";
import { CloseIcon, GitHubIcon, HelpIcon, LogoIcon, MenuIcon } from "./icons";
import styles from "./AppHeader.module.css";

export const REPO_URL = "https://github.com/cdanielsen/next-passphrase";

/** Phones' stand-in for the header's links, which leave no room for the wordmark. */
const HeaderMenu = () => {
  const [open, setOpen] = useState(false);
  const id = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
  };

  return (
    <div ref={menuRef} className={`${styles.menu} ${styles.narrowOnly}`}>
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
        <ul id={id} className={styles.panel}>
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
      <ThemeToggle className={styles.iconLink} />
      <HeaderMenu />
    </nav>
  </header>
);

export default AppHeader;
