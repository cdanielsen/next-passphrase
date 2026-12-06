// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import PassphraseGenerator, {
  MNEMONIC_DEBOUNCE_MS,
} from "./PassphraseGenerator";
import { DEFAULT_WORDS } from "../../shared/passphrase";

interface RequestBody {
  passphrase: string;
  mode: string;
}

const fetchMock =
  vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
const writeText = vi.fn<(text: string) => Promise<void>>();

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const requestBodies = () =>
  fetchMock.mock.calls.map(
    ([, init]) => JSON.parse(init.body as string) as RequestBody,
  );

/** The passphrase shown, read from the screen-reader copy of each word. */
const shownPassphrase = () =>
  within(screen.getByRole("list", { name: "Your passphrase" }))
    .getAllByRole("listitem")
    .map((li) => li.querySelector(".visually-hidden")?.textContent ?? "")
    .join(" ");

const renderGenerator = () =>
  render(
    <MemoryRouter>
      <PassphraseGenerator />
    </MemoryRouter>,
  );

const findMnemonic = (text: string) =>
  screen.findByText(
    (_, el) => el?.tagName === "BLOCKQUOTE" && el.textContent === text,
  );

const button = (name: string) => screen.getByRole("button", { name });
const radio = (name: string) => screen.getByRole("radio", { name });
const wordCountSlider = () =>
  screen.getByRole("slider", { name: "Number of words" });
const setWordCount = (count: number) => {
  fireEvent.change(wordCountSlider(), { target: { value: String(count) } });
};
const crackSentence = () =>
  screen.getByText(/^At 100 billion guesses a second/).textContent;

beforeEach(() => {
  // jsdom lacks matchMedia (used by the roll animation's reduced-motion check)
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({ matches: false, media: query })),
  );
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
  writeText.mockResolvedValue(undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockImplementation((_url, init) => {
    const { passphrase } = JSON.parse(init.body as string) as RequestBody;
    return Promise.resolve(
      jsonResponse(200, { message: `Mnemonic for ${passphrase}` }),
    );
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fetchMock.mockReset();
  writeText.mockReset();
});

describe("PassphraseGenerator", () => {
  it("shows a passphrase on load without contacting the AI", () => {
    renderGenerator();

    expect(shownPassphrase().split(" ")).toHaveLength(DEFAULT_WORDS);
    expect(radio("Off")).toHaveProperty("checked", true);
    expect(wordCountSlider()).toHaveProperty("value", "5");
    expect(screen.getByText("Strong enough for most accounts.")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rolls new words locally while the mnemonic is off", () => {
    renderGenerator();
    const first = shownPassphrase();

    fireEvent.click(button("Roll again"));

    expect(shownPassphrase()).not.toBe(first);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("describes what each mnemonic option does", () => {
    renderGenerator();
    const description = (name: string) =>
      document.getElementById(
        radio(name).getAttribute("aria-describedby") ?? "",
      )?.textContent;

    expect(description("Off")).toBe("Nothing leaves your device");
    expect(description("Plain")).toBe("A short, simple sentence");
  });

  it("requests a mnemonic for the current words as soon as a style is picked", async () => {
    renderGenerator();
    const passphrase = shownPassphrase();

    fireEvent.click(radio("Plain"));

    expect(requestBodies()).toEqual([{ passphrase, mode: "standard" }]);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/mnemonic");
    expect(await findMnemonic(`Mnemonic for ${passphrase}`)).toBeTruthy();
  });

  it("rewrites the mnemonic right away when the style changes", () => {
    renderGenerator();
    const passphrase = shownPassphrase();

    fireEvent.click(radio("Plain"));
    fireEvent.click(radio("McConaughey"));

    expect(requestBodies()).toEqual([
      { passphrase, mode: "standard" },
      { passphrase, mode: "mcconaughey" },
    ]);
  });

  it("waits for re-rolling to stop, then requests once for the final words", () => {
    renderGenerator();
    fireEvent.click(radio("Plain"));
    fetchMock.mockClear();
    vi.useFakeTimers();

    fireEvent.click(button("Roll again"));
    fireEvent.click(button("Roll again"));
    fireEvent.click(button("Roll again"));
    const final = shownPassphrase();
    expect(screen.getByText("Writing one once you stop rolling…")).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(MNEMONIC_DEBOUNCE_MS - 1);
    });
    expect(fetchMock).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(requestBodies()).toEqual([{ passphrase: final, mode: "standard" }]);
  });

  it("drops a pending request when switched off", () => {
    renderGenerator();
    fireEvent.click(radio("Plain"));
    fetchMock.mockClear();
    vi.useFakeTimers();

    fireEvent.click(button("Roll again"));
    fireEvent.click(radio("Off"));
    act(() => {
      vi.advanceTimersByTime(MNEMONIC_DEBOUNCE_MS * 2);
    });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByText(/once you stop rolling/)).toBeNull();
  });

  it("writes a new mnemonic for the same words on request", async () => {
    renderGenerator();
    const passphrase = shownPassphrase();
    fireEvent.click(radio("Plain"));
    await findMnemonic(`Mnemonic for ${passphrase}`);

    fireEvent.click(button("Write another"));

    expect(requestBodies()[1]).toEqual({ passphrase, mode: "standard" });
    expect(shownPassphrase()).toBe(passphrase);
  });

  it("adds words without rerolling the ones already shown", () => {
    renderGenerator();
    const first = shownPassphrase();

    setWordCount(6);

    const words = shownPassphrase().split(" ");
    expect(words).toHaveLength(6);
    expect(words.slice(0, DEFAULT_WORDS).join(" ")).toBe(first);
    expect(wordCountSlider()).toHaveProperty("value", "6");
    expect(screen.getByText(/^Very strong\./)).toBeTruthy();
  });

  it("removes words from the end", () => {
    renderGenerator();
    const first = shownPassphrase().split(" ");

    setWordCount(3);

    expect(shownPassphrase().split(" ")).toEqual(first.slice(0, 3));
    expect(screen.getByText("Too short. Add a word or two.")).toBeTruthy();
  });

  it("rerolls a single word and leaves the rest alone", () => {
    renderGenerator();
    const first = shownPassphrase().split(" ");

    fireEvent.click(button(`Reroll ${first[1]}`));

    const words = shownPassphrase().split(" ");
    expect(words).toHaveLength(first.length);
    expect(words.filter((_, i) => i !== 1)).toEqual(
      first.filter((_, i) => i !== 1),
    );
    expect(
      screen.getByText(`Replaced ${first[1]} with ${words[1]}`),
    ).toBeTruthy();
  });

  it("removes a single word and updates the strength", () => {
    renderGenerator();
    const first = shownPassphrase().split(" ");

    fireEvent.click(button(`Remove ${first[2]}`));

    expect(shownPassphrase().split(" ")).toEqual(
      first.filter((_, i) => i !== 2),
    );
    expect(wordCountSlider()).toHaveProperty("value", "4");
    expect(screen.getByText(`Removed ${first[2]}`)).toBeTruthy();
  });

  it("won't remove words below the minimum", () => {
    renderGenerator();
    setWordCount(3);
    const first = shownPassphrase().split(" ");

    const remove = button(`Remove ${first[0]}`);
    expect(remove.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(remove);

    expect(shownPassphrase().split(" ")).toEqual(first);
  });

  it("asks for a new mnemonic after a word is rerolled", () => {
    renderGenerator();
    fireEvent.click(radio("Plain"));
    fetchMock.mockClear();
    vi.useFakeTimers();

    fireEvent.click(button(`Reroll ${shownPassphrase().split(" ")[0]}`));
    act(() => {
      vi.advanceTimersByTime(MNEMONIC_DEBOUNCE_MS);
    });

    expect(requestBodies()).toEqual([
      { passphrase: shownPassphrase(), mode: "standard" },
    ]);
  });

  it("says how long the chosen length takes to crack", () => {
    renderGenerator();
    expect(crackSentence()).toBe(
      "At 100 billion guesses a second, these 5 words take 9 years to crack.",
    );

    setWordCount(3);
    expect(crackSentence()).toBe(
      "At 100 billion guesses a second, these 3 words take 5 seconds to crack.",
    );

    setWordCount(6);
    expect(crackSentence()).toBe(
      "At 100 billion guesses a second, these 6 words take 70,000 years to crack.",
    );
    expect(wordCountSlider().getAttribute("aria-valuetext")).toBe("6 words");
  });

  it("links each claim to its part of How it works", () => {
    renderGenerator();

    expect(
      screen
        .getByRole("link", { name: "Why 100 billion?" })
        .getAttribute("href"),
    ).toBe("/about#crack");
    expect(
      screen
        .getByRole("link", { name: "What gets sent, and where" })
        .getAttribute("href"),
    ).toBe("/about#privacy");
  });

  it("highlights the passphrase words inside the mnemonic", async () => {
    renderGenerator();
    const words = shownPassphrase().split(" ");

    fireEvent.click(radio("Plain"));
    const quote = await findMnemonic(`Mnemonic for ${words.join(" ")}`);

    expect(
      Array.from(quote.querySelectorAll("mark"), (m) => m.textContent),
    ).toEqual(words);
  });

  it("copies the passphrase and confirms it", async () => {
    renderGenerator();

    fireEvent.click(button("Copy passphrase"));

    expect(writeText).toHaveBeenCalledWith(shownPassphrase());
    expect(await screen.findByText("Copied to clipboard")).toBeTruthy();
  });

  it("shows the server's error message verbatim", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(503, { error: "AI mnemonics are unavailable right now." }),
    );
    renderGenerator();

    fireEvent.click(radio("Plain"));

    const alert = await screen.findByRole("alert");
    // No "Please try again" when retrying won't help
    expect(alert.textContent).toContain(
      "AI mnemonics are unavailable right now.",
    );
    expect(alert.textContent).not.toMatch(/try again/i);
  });

  it("explains network failures", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    renderGenerator();

    fireEvent.click(radio("Plain"));

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Couldn't reach the server. Check your connection and try again.",
    );
  });
});
