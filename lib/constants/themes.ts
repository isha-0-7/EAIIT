/** The colors of each theme are in `app/globals.css`. The first one is the default. */
export const THEMES = [
  { name: "amber-executive", label: "Amber Executive", mode: "light" },
  { name: "harbor-teal", label: "Harbor Teal", mode: "light" },
  { name: "rose-quartz", label: "Rose Quartz", mode: "light" },
  { name: "emerald-workspace", label: "Emerald Workspace", mode: "light" },
  { name: "tangerine-office", label: "Tangerine Office", mode: "light" },
  { name: "amethyst-studio", label: "Amethyst Studio", mode: "light" },
  { name: "midnight", label: "Midnight", mode: "dark" },
  { name: "harbor-night", label: "Harbor Night", mode: "dark" },
  { name: "amber-night", label: "Amber Night", mode: "dark" },
  { name: "rose-night", label: "Rose Night", mode: "dark" },
  { name: "emerald-night", label: "Emerald Night", mode: "dark" },
  { name: "amethyst-night", label: "Amethyst Night", mode: "dark" },
  { name: "graphite", label: "Graphite", mode: "dark" },
] as const;

export type Theme = (typeof THEMES)[number];
export type ThemeName = Theme["name"];
/** The kinds of themes. */
export type Shade = Theme["mode"];
/** What people choose. `system` follows the device. */
export type ThemeMode = Shade | "system";

export const THEME_NAMES: ThemeName[] = THEMES.map(({ name }) => name);

/** Names that browsers may still have saved, and the theme that replaced each. */
const RETIRED: Record<string, ThemeName> = {
  light: "amber-executive",
  marigold: "amber-executive",
  ocean: "harbor-teal",
  forest: "emerald-workspace",
  sunset: "amber-executive",
  rose: "rose-quartz",
  orchid: "amethyst-studio",
  dark: "midnight",
  glass: "midnight",
  plum: "amber-night",
  "canary-night": "amber-night",
  "miro-canary": "amber-executive",
  "sapphire-office": "tangerine-office",
};

/** The theme on the page. */
export const THEME_STORAGE_KEY = "eaiit.theme";
export const THEME_MODE_KEY = "eaiit.theme-mode";
/** The theme that was picked last for each mode. */
export const THEME_PICK_KEYS: Record<Shade, string> = { light: "eaiit.theme-light", dark: "eaiit.theme-dark" };
export const DARK_DEVICE = "(prefers-color-scheme: dark)";

/** The first theme of each mode, for people who haven't picked one. */
export const DEFAULT_THEMES: Record<Shade, ThemeName> = { light: "amber-executive", dark: "midnight" };

/** Runs before the page is drawn, so neither a retired name nor the device's setting shows the wrong theme first. */
export const THEME_SCRIPT = `try{var s=localStorage,k=${JSON.stringify(THEME_STORAGE_KEY)},r=${JSON.stringify(RETIRED)},n=r[s.getItem(k)];if(n)s.setItem(k,n);if(s.getItem(${JSON.stringify(THEME_MODE_KEY)})==="system"){var m=matchMedia(${JSON.stringify(DARK_DEVICE)}).matches?"dark":"light";s.setItem(k,s.getItem(${JSON.stringify(THEME_PICK_KEYS)}[m])||${JSON.stringify(DEFAULT_THEMES)}[m])}}catch(e){}`;

export function findTheme(name: string | undefined): Theme {
  return THEMES.find((theme) => theme.name === name) ?? THEMES[0];
}
