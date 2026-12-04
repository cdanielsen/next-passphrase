// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import About from "./About";
import Root from "./Root";

const scrollIntoView = vi.fn();
const scrollTo = vi.fn();

beforeEach(() => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({ matches: false, media: query })),
  );
  Element.prototype.scrollIntoView = scrollIntoView;
  vi.stubGlobal("scrollTo", scrollTo);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  scrollIntoView.mockReset();
  scrollTo.mockReset();
});

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<Root />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </MemoryRouter>,
  );

it("explains each topic, with the numbers the app uses", () => {
  renderAt("/about");

  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "How it works",
  );
  expect(
    screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent),
  ).toEqual([
    "Five dice pick each word",
    "Long beats clever",
    "Why 100 billion guesses a second?",
    "What leaves your device",
  ]);
  expect(screen.getByText(/has 7,776 words/)).toBeTruthy();
  expect(screen.getByText("64.6 bits")).toBeTruthy();
  expect(document.title).toBe("How it works · Next Passphrase");
});

it("keeps the AI provider unnamed", () => {
  renderAt("/about");
  expect(document.body.textContent).toMatch(/an AI provider/);
  expect(document.body.textContent).not.toMatch(/openai/i);
});

it("starts at the top, or at the topic in the link", () => {
  renderAt("/about");
  expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });

  cleanup();
  renderAt("/about#crack");
  expect(scrollIntoView).toHaveBeenCalled();
  expect(scrollIntoView.mock.contexts.at(-1)).toBe(
    document.getElementById("crack"),
  );
});

it("sends old /#how links to the About page", () => {
  renderAt("/#how");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "How it works",
  );
});
