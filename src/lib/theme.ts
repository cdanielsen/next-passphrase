/**
 * Light/dark theme. With nothing stored the page follows the system setting;
 * an explicit choice is saved and applied as <html data-theme>, which the
 * tokens in src/styles/tokens.css honor in both directions.
 *
 * index.html applies the stored theme with an inline script before first
 * paint, using the same storage key.
 */
export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_STORAGE_KEY = "theme";

const isTheme = (value: unknown): value is Theme =>
  THEMES.includes(value as Theme);

/** The saved theme, or null if none is saved or storage is blocked. */
export const readStoredTheme = (): Theme | null => {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
};

export const storeTheme = (theme: Theme) => {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private mode or blocked storage: the choice lasts for this visit only
  }
};

export const applyTheme = (theme: Theme) => {
  document.documentElement.dataset.theme = theme;
};

const systemTheme = (): Theme =>
  window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

/** The theme the page is showing: the saved choice, else the system's. */
export const currentTheme = (): Theme => readStoredTheme() ?? systemTheme();
