// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import { chooseAccent, currentAccent } from "./accent";

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  delete document.documentElement.dataset.accent;
});

describe("accent", () => {
  it("is blue until one is chosen", () => {
    expect(currentAccent()).toBe("blue");
  });

  it("applies and remembers a choice", () => {
    chooseAccent("teal");
    expect(document.documentElement.dataset.accent).toBe("teal");
    expect(currentAccent()).toBe("teal");
  });

  it("ignores unknown stored values", () => {
    localStorage.setItem("accent", "chartreuse");
    expect(currentAccent()).toBe("blue");
  });

  it("still applies when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(currentAccent()).toBe("blue");
    chooseAccent("violet");
    expect(document.documentElement.dataset.accent).toBe("violet");
  });
});
