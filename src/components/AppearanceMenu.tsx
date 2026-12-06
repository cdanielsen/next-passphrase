import { useId, useRef, useState, type CSSProperties } from "react";

import { useDismiss } from "../hooks/useDismiss";
import {
  ACCENT_LABELS,
  ACCENTS,
  chooseAccent,
  currentAccent,
  type Accent,
} from "../lib/accent";
import {
  chooseTheme,
  currentThemeChoice,
  THEME_CHOICES,
  type ThemeChoice,
} from "../lib/theme";
import { AutoIcon, CheckIcon, MoonIcon, SunIcon } from "./icons";
import styles from "./AppearanceMenu.module.css";

const THEME_LABELS: Record<ThemeChoice, string> = {
  light: "Light",
  dark: "Dark",
  system: "Auto",
};

const THEME_ICONS: Record<ThemeChoice, typeof SunIcon> = {
  light: SunIcon,
  dark: MoonIcon,
  system: AutoIcon,
};

interface AppearanceMenuProps {
  /** The header's icon button look */
  buttonClassName: string;
  /** The header's popover look and position */
  panelClassName: string;
}

/**
 * A dot in the current accent that opens the theme (light, dark, or the
 * system's) and accent choices. Both apply at once and are saved.
 */
const AppearanceMenu = ({
  buttonClassName,
  panelClassName,
}: AppearanceMenuProps) => {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeChoice>(currentThemeChoice);
  const [accent, setAccent] = useState<Accent>(currentAccent);
  const id = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  useDismiss(open, setOpen, containerRef, buttonRef);

  return (
    <div ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        className={buttonClassName}
        aria-label="Appearance"
        title="Appearance"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen(!open);
        }}
      >
        <span className={styles.dot} />
      </button>
      {open && (
        <div
          id={id}
          role="group"
          aria-label="Appearance"
          className={`${panelClassName} ${styles.panel}`}
        >
          <fieldset className={styles.group}>
            <legend className={styles.legend}>Theme</legend>
            <div className={styles.segments}>
              {THEME_CHOICES.map((choice) => {
                const Icon = THEME_ICONS[choice];
                return (
                  <label key={choice} className={styles.segment}>
                    <input
                      type="radio"
                      name={`${id}-theme`}
                      value={choice}
                      checked={theme === choice}
                      onChange={() => {
                        setTheme(choice);
                        chooseTheme(choice);
                      }}
                    />
                    <Icon size={16} />
                    {THEME_LABELS[choice]}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <fieldset className={styles.group}>
            <legend className={styles.legend}>Accent</legend>
            <div className={styles.swatches}>
              {ACCENTS.map((choice) => (
                <label
                  key={choice}
                  className={styles.swatch}
                  style={
                    {
                      "--swatch": `var(--accent-${choice})`,
                    } as CSSProperties
                  }
                >
                  <input
                    type="radio"
                    name={`${id}-accent`}
                    value={choice}
                    checked={accent === choice}
                    onChange={() => {
                      setAccent(choice);
                      chooseAccent(choice);
                    }}
                  />
                  <span className={styles.color}>
                    {accent === choice && <CheckIcon size={18} />}
                  </span>
                  {ACCENT_LABELS[choice]}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}
    </div>
  );
};

export default AppearanceMenu;
