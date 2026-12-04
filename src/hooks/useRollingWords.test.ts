// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ROLL_FRAME_MS, useRollingWords } from "./useRollingWords";

const WORDS = ["canola", "nest", "doze"];

const stubReducedMotion = (reduce: boolean) => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({ matches: reduce, media: query })),
  );
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** One act per frame: each frame's timer is set after the previous render. */
const advanceFrames = (frames: number) => {
  for (let i = 0; i < frames; i++) {
    act(() => {
      vi.advanceTimersByTime(ROLL_FRAME_MS);
    });
  }
};

describe("useRollingWords", () => {
  it("settles rows one after another on the real words", () => {
    stubReducedMotion(false);
    const { result } = renderHook(() => useRollingWords(WORDS));
    expect(result.current.every((w) => w.rolling)).toBe(true);

    advanceFrames(3);
    expect(result.current.map((w) => w.rolling)).toEqual([false, true, true]);
    expect(result.current[0].shown).toBe("canola");

    advanceFrames(4);
    expect(result.current.map((w) => w.shown)).toEqual(WORDS);
    expect(result.current.some((w) => w.rolling)).toBe(false);
  });

  it("rolls only the given rows", () => {
    stubReducedMotion(false);
    const { result } = renderHook(() => useRollingWords(WORDS, [2]));
    expect(result.current.map((w) => w.rolling)).toEqual([false, false, true]);
    expect(result.current.slice(0, 2).map((w) => w.shown)).toEqual([
      "canola",
      "nest",
    ]);
  });

  it("restarts the roll when new words come in", () => {
    stubReducedMotion(false);
    const { result, rerender } = renderHook(
      ({ words, roll }) => useRollingWords(words, roll),
      { initialProps: { words: WORDS, roll: [] as number[] } },
    );
    expect(result.current.some((w) => w.rolling)).toBe(false);

    const next = ["canola", "fable", "doze"];
    rerender({ words: next, roll: [1] });
    expect(result.current.map((w) => w.rolling)).toEqual([false, true, false]);

    advanceFrames(3);
    expect(result.current.map((w) => w.shown)).toEqual(next);
  });

  it("shows the words at once with reduced motion", () => {
    stubReducedMotion(true);
    const { result } = renderHook(() => useRollingWords(WORDS));
    expect(result.current.map((w) => w.shown)).toEqual(WORDS);
    expect(vi.getTimerCount()).toBe(0);
  });
});
