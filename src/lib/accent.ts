/**
 * Accent color: blue by default, or a saved choice applied as
 * <html data-accent>. src/styles/tokens.css sets each accent's light and dark
 * shade.
 *
 * index.html applies the stored accent with an inline script before first
 * paint, using the same storage key.
 */
export const ACCENTS = ["blue", "violet", "teal"] as const;
export type Accent = (typeof ACCENTS)[number];

export const ACCENT_LABELS: Record<Accent, string> = {
  blue: "Blue",
  violet: "Violet",
  teal: "Teal",
};

export const ACCENT_STORAGE_KEY = "accent";

const isAccent = (value: unknown): value is Accent =>
  ACCENTS.includes(value as Accent);

/** The saved accent, else blue (also when storage is blocked). */
export const currentAccent = (): Accent => {
  try {
    const value = localStorage.getItem(ACCENT_STORAGE_KEY);
    return isAccent(value) ? value : "blue";
  } catch {
    return "blue";
  }
};

/** Shows `accent` and saves it for next time. */
export const chooseAccent = (accent: Accent) => {
  document.documentElement.dataset.accent = accent;
  try {
    localStorage.setItem(ACCENT_STORAGE_KEY, accent);
  } catch {
    // Private mode or blocked storage: the choice lasts for this visit only
  }
};
