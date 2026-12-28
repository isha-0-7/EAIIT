import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

import { Providers } from "@/app/providers";
import { AppearancePanel } from "@/components/navigation/appearance-panel";
import { ThemeSwitcher } from "@/components/navigation/theme-switcher";
import { findTheme, THEME_SCRIPT, THEMES } from "@/lib/constants/themes";

let isDark = false;
let listeners: (() => void)[] = [];

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
  isDark = false;
  listeners = [];
  vi.stubGlobal("matchMedia", (query: string) => ({
    media: query,
    get matches() {
      return query.includes("dark") && isDark;
    },
    addEventListener: (_type: string, listener: () => void) => listeners.push(listener),
    removeEventListener: (_type: string, listener: () => void) => {
      listeners = listeners.filter((item) => item !== listener);
    },
    addListener: () => undefined,
    removeListener: () => undefined,
  }));
});

const applied = () => findTheme(document.documentElement.dataset.theme);

const choose = async (name: string) => {
  await userEvent.click(screen.getByRole("button", { name: "Change theme" }));
  await userEvent.click(await screen.findByRole("menuitemradio", { name }));
};

it("switches between a light and a dark theme, and remembers the one picked for each", async () => {
  render(<Providers><ThemeSwitcher /><AppearancePanel /></Providers>);
  const themes = within(screen.getByRole("radiogroup", { name: "Theme" }));
  expect(themes.getAllByRole("radio")).toHaveLength(THEMES.length);

  await choose("Dark");
  expect(applied().mode).toBe("dark");
  await userEvent.click(themes.getByRole("radio", { name: "Graphite" }));
  expect(applied().name).toBe("graphite");

  await choose("Light");
  expect(applied().mode).toBe("light");
  await choose("Dark");
  expect(applied().name).toBe("graphite");
});

it("follows the device with System, also when the device changes", async () => {
  render(<Providers><ThemeSwitcher /></Providers>);
  await choose("System");
  expect(applied().mode).toBe("light");

  isDark = true;
  act(() => listeners.forEach((listener) => listener()));
  expect(applied().mode).toBe("dark");
});

it("applies System before the page is drawn", () => {
  localStorage.setItem("eaiit.theme", "amber-executive");
  localStorage.setItem("eaiit.theme-mode", "system");
  localStorage.setItem("eaiit.theme-dark", "rose-night");
  isDark = true;
  window.eval(THEME_SCRIPT);

  expect(localStorage.getItem("eaiit.theme")).toBe("rose-night");
});
