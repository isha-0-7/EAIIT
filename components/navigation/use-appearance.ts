"use client";

import { useTheme } from "next-themes";
import { useEffect, useSyncExternalStore } from "react";

import {
  DARK_DEVICE,
  DEFAULT_THEMES,
  findTheme,
  THEME_MODE_KEY,
  THEME_PICK_KEYS,
  THEME_STORAGE_KEY,
  type Shade,
  type ThemeMode,
  type ThemeName,
} from "@/lib/constants/themes";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab changed it.
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Browsers can block storage. The choice then lasts until the page is reloaded. */
function read(key: string): string | undefined {
  try {
    return localStorage.getItem(key) ?? undefined;
  } catch {
    return undefined;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Nothing to keep it in.
  }
}

const deviceShade = (): Shade => (window.matchMedia(DARK_DEVICE).matches ? "dark" : "light");

function pickFor(shade: Shade): ThemeName {
  const picked = findTheme(read(THEME_PICK_KEYS[shade]));

  return picked.mode === shade ? picked.name : DEFAULT_THEMES[shade];
}

function getMode(): ThemeMode {
  return read(THEME_MODE_KEY) === "system" ? "system" : findTheme(read(THEME_STORAGE_KEY)).mode;
}

function saveMode(mode: ThemeMode) {
  write(THEME_MODE_KEY, mode);
  for (const listener of listeners) listener();
}

/** The theme on the page, and whether it follows the device. */
export function useAppearance() {
  const { theme, setTheme } = useTheme();
  const mode = useSyncExternalStore<ThemeMode>(subscribe, getMode, () => "light");
  const current = findTheme(theme);

  const setMode = (next: ThemeMode) => {
    // Someone may have a theme from before modes existed. It counts as their pick.
    write(THEME_PICK_KEYS[current.mode], current.name);
    setTheme(pickFor(next === "system" ? deviceShade() : next));
    saveMode(next);
  };

  const pickTheme = (name: ThemeName) => {
    const { mode: shade } = findTheme(name);
    write(THEME_PICK_KEYS[shade], name);
    setTheme(name);
    // System stays on only while the pick suits the device.
    saveMode(mode === "system" && deviceShade() === shade ? "system" : shade);
  };

  return { theme: current.name, mode, setMode, pickTheme };
}

/** Changes the theme when the device switches between light and dark. */
export function DeviceThemeSync() {
  const { setTheme } = useTheme();

  useEffect(() => {
    const device = window.matchMedia(DARK_DEVICE);
    const onChange = () => {
      if (getMode() === "system") setTheme(pickFor(deviceShade()));
    };
    device.addEventListener("change", onChange);

    return () => device.removeEventListener("change", onChange);
  }, [setTheme]);

  return null;
}
