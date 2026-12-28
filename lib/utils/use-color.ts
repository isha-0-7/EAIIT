"use client";

import { useSyncExternalStore } from "react";

import { COLOR_STORAGE_KEY, COLORS, type ColorName } from "@/lib/constants/themes";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  // Follows a change made in another tab.
  const onStorage = (event: StorageEvent) => {
    if (event.key === COLOR_STORAGE_KEY) applyColor(toColor(event.newValue));
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const toColor = (value: string | null | undefined): ColorName =>
  COLORS.find((color) => color.name === value)?.name ?? COLORS[0].name;

function applyColor(color: ColorName) {
  document.documentElement.dataset.color = color;
  listeners.forEach((listener) => listener());
}

function setColor(color: ColorName) {
  try {
    localStorage.setItem(COLOR_STORAGE_KEY, color);
  } catch {
    // Without storage, the color lasts until the page is closed.
  }
  applyColor(color);
}

/** The main color of the interface, which this browser remembers. */
export function useColor() {
  const color = useSyncExternalStore(
    subscribe,
    () => toColor(document.documentElement.dataset.color),
    () => COLORS[0].name,
  );

  return { color, setColor };
}
