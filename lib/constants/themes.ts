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

export const THEME_STORAGE_KEY = "eaiit.theme";

/** Runs before the page is drawn, so a retired name never shows the wrong theme. */
export const THEME_SCRIPT = `try{var k=${JSON.stringify(THEME_STORAGE_KEY)},r=${JSON.stringify(RETIRED)},n=r[localStorage.getItem(k)];if(n)localStorage.setItem(k,n)}catch(e){}`;

export function findTheme(name: string | undefined): Theme {
  return THEMES.find((theme) => theme.name === name) ?? THEMES[0];
}
