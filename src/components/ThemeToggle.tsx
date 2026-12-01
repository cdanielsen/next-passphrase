import { useState } from "react";

import { MoonIcon, SunIcon } from "./icons";
import { applyTheme, currentTheme, storeTheme, type Theme } from "../lib/theme";

/** Switches between light and dark, overriding the system setting. */
const ThemeToggle = ({ className }: { className?: string }) => {
  const [theme, setTheme] = useState<Theme>(currentTheme);
  const next: Theme = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      className={className}
      aria-label={`Switch to ${next} mode`}
      onClick={() => {
        setTheme(next);
        applyTheme(next);
        storeTheme(next);
      }}
    >
      {theme === "dark" ? <SunIcon /> : <MoonIcon />}
    </button>
  );
};

export default ThemeToggle;
