// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  applyTheme,
  chooseTheme,
  currentTheme,
  currentThemeChoice,
  readStoredTheme,
  storeTheme,
} from "./theme";

const stubSystemDark = (dark: boolean) => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({ matches: dark, media: query })),
  );
};

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  delete document.documentElement.dataset.theme;
});

describe("theme", () => {
  it("follows the system setting when nothing is saved", () => {
    stubSystemDark(true);
    expect(readStoredTheme()).toBeNull();
    expect(currentTheme()).toBe("dark");

    stubSystemDark(false);
    expect(currentTheme()).toBe("light");
  });

  it("prefers a saved choice over the system setting", () => {
    stubSystemDark(true);
    storeTheme("light");
    expect(currentTheme()).toBe("light");
  });

  it("ignores unknown stored values", () => {
    localStorage.setItem("theme", "sepia");
    expect(readStoredTheme()).toBeNull();
  });

  it("falls back when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(readStoredTheme()).toBeNull();
  });

  it("applies the theme to the root element", () => {
    applyTheme("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("chooses a fixed theme, or the system's again", () => {
    expect(currentThemeChoice()).toBe("system");

    chooseTheme("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(currentThemeChoice()).toBe("dark");

    chooseTheme("system");
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(currentThemeChoice()).toBe("system");
  });
});
