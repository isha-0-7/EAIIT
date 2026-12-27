export const THEMES = ["light", "dark"] as const;

export type ThemeName = (typeof THEMES)[number];

/** Browsers may still have the retired Glass theme saved, so it shows as Dark. */
export const THEME_ATTRIBUTES: Record<string, ThemeName> = { light: "light", dark: "dark", glass: "dark" };

export const THEME_STORAGE_KEY = "eaiit.theme";
