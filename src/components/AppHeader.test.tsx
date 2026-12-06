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
  delete document.documentElement.dataset.accent;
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

it("picks the theme and accent in the Appearance menu, and remembers them", () => {
  renderHeader();
  const button = screen.getByRole("button", { name: "Appearance" });
  fireEvent.click(button);
  expect(button.getAttribute("aria-expanded")).toBe("true");

  // Nothing saved: following the system, in blue
  expect(screen.getByRole("radio", { name: "Auto" })).toHaveProperty(
    "checked",
    true,
  );
  expect(screen.getByRole("radio", { name: "Blue" })).toHaveProperty(
    "checked",
    true,
  );

  fireEvent.click(screen.getByRole("radio", { name: "Dark" }));
  expect(document.documentElement.dataset.theme).toBe("dark");
  expect(localStorage.getItem("theme")).toBe("dark");

  fireEvent.click(screen.getByRole("radio", { name: "Violet" }));
  expect(document.documentElement.dataset.accent).toBe("violet");
  expect(localStorage.getItem("accent")).toBe("violet");

  // Auto forgets the saved theme
  fireEvent.click(screen.getByRole("radio", { name: "Auto" }));
  expect(document.documentElement.dataset.theme).toBeUndefined();
  expect(localStorage.getItem("theme")).toBeNull();

  // Choosing keeps the panel open; Escape closes it and refocuses the dot
  expect(button.getAttribute("aria-expanded")).toBe("true");
  fireEvent.keyDown(document, { key: "Escape" });
  expect(button.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(button);
});

it("opens with the saved choices selected", () => {
  localStorage.setItem("theme", "light");
  localStorage.setItem("accent", "teal");
  renderHeader();
  fireEvent.click(screen.getByRole("button", { name: "Appearance" }));
  expect(screen.getByRole("radio", { name: "Light" })).toHaveProperty(
    "checked",
    true,
  );
  expect(screen.getByRole("radio", { name: "Teal" })).toHaveProperty(
    "checked",
    true,
  );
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
