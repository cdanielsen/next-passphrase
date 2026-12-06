// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import AppHeader from "./AppHeader";

beforeEach(() => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({ matches: false, media: query })),
  );
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
  delete document.documentElement.dataset.theme;
});

const renderHeader = () =>
  render(
    <MemoryRouter>
      <AppHeader />
    </MemoryRouter>,
  );

it("leaves the page's h1 to the page", () => {
  renderHeader();
  expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
  expect(
    screen.getByRole("link", { name: "Next Passphrase" }).getAttribute("href"),
  ).toBe("/");
});

it("links to How it works and the source on GitHub", () => {
  renderHeader();
  expect(
    screen.getByRole("link", { name: "How it works" }).getAttribute("href"),
  ).toBe("/about");
  expect(
    screen
      .getByRole("link", { name: "Source code on GitHub" })
      .getAttribute("href"),
  ).toBe("https://github.com/cdanielsen/next-passphrase");
});

it("switches the theme and remembers the choice", () => {
  renderHeader();

  fireEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }));

  expect(document.documentElement.dataset.theme).toBe("dark");
  expect(localStorage.getItem("theme")).toBe("dark");
  expect(
    screen.getByRole("button", { name: "Switch to light mode" }),
  ).toBeTruthy();
});

it("puts the links in a menu on phones", () => {
  renderHeader();
  const button = screen.getByRole("button", { name: "Menu" });
  expect(button.getAttribute("aria-expanded")).toBe("false");

  fireEvent.click(button);
  expect(button.getAttribute("aria-expanded")).toBe("true");
  const menu = document.getElementById(
    button.getAttribute("aria-controls") ?? "",
  );
  expect(
    [...(menu?.querySelectorAll("a") ?? [])].map((a) => [
      a.textContent,
      a.getAttribute("href"),
    ]),
  ).toEqual([
    ["How it works", "/about"],
    ["Source on GitHub", "https://github.com/cdanielsen/next-passphrase"],
  ]);

  // Escape closes it and returns focus to the button
  fireEvent.keyDown(document, { key: "Escape" });
  expect(button.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(button);

  // So do a tap outside it, and following a link
  fireEvent.click(button);
  fireEvent.pointerDown(document.body);
  expect(button.getAttribute("aria-expanded")).toBe("false");

  fireEvent.click(button);
  fireEvent.click(screen.getByText("How it works"));
  expect(button.getAttribute("aria-expanded")).toBe("false");
});
