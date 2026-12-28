export const THEMES = ["light", "dark"] as const;

export type ThemeName = (typeof THEMES)[number];

/** Browsers may still have the retired Glass theme saved, so it shows as Dark. */
export const THEME_ATTRIBUTES: Record<string, ThemeName> = { light: "light", dark: "dark", glass: "dark" };

export const THEME_STORAGE_KEY = "eaiit.theme";

/** Yellow comes first because it's the default. `app/globals.css` has the shades. */
export const COLORS = [
  { name: "yellow", label: "Yellow", swatch: "#ffcf3d" },
  { name: "purple", label: "Purple", swatch: "#6a45d9" },
  { name: "blue", label: "Blue", swatch: "#1f66e0" },
  { name: "green", label: "Green", swatch: "#12805a" },
  { name: "orange", label: "Orange", swatch: "#c2500a" },
  { name: "pink", label: "Pink", swatch: "#c9287a" },
] as const;

export type ColorName = (typeof COLORS)[number]["name"];

export const COLOR_STORAGE_KEY = "eaiit.color";

/** Runs before the page is drawn, so the saved color doesn't flash in late. */
export const COLOR_SCRIPT = `try{var c=localStorage.getItem(${JSON.stringify(COLOR_STORAGE_KEY)});if(c)document.documentElement.dataset.color=c}catch(e){}`;
