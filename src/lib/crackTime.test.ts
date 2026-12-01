import { describe, expect, it } from "vitest";

import { crackTimeLabel, formatDuration } from "./crackTime";

describe("crackTimeLabel", () => {
  it.each([
    [3, "5 seconds"],
    [4, "10 hours"],
    [5, "9 years"],
    [6, "70,000 years"],
  ])("labels %i words as %s", (words, label) => {
    expect(crackTimeLabel(words)).toBe(label);
  });
});

describe("formatDuration", () => {
  it.each([
    [0.2, "1 second"],
    [42, "42 seconds"],
    [600, "10 minutes"],
    [3 * 86_400, "3 days"],
    [1234 * 365.25 * 86_400, "1,200 years"],
  ])("formats %f seconds as %s", (seconds, label) => {
    expect(formatDuration(seconds)).toBe(label);
  });
});
