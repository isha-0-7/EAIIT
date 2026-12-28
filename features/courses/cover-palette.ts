export interface CoverColors {
  ground: string;
  /** Large shapes that stand out from the ground. */
  shape: string;
  /** The category's other tone, for supporting shapes. */
  tone: string;
  pop: string;
  ink: string;
  paper: string;
}

/** How far each category's hue lies from the theme's, in degrees. */
const HUE_SHIFTS: Record<string, number> = {
  Compliance: 0,
  "Information security": -50,
  "Health and safety": 50,
  "People and culture": 25,
  "Customer service": -25,
  Operations: -38,
};

/** A color near the theme's hue, which `app/globals.css` sets. */
function mix(lightness: number, chroma: number, shift: number): string {
  return `oklch(${lightness} calc(${chroma} * var(--cover-chroma)) calc(var(--cover-hue) + ${shift} * var(--cover-spread)))`;
}

/** Always the same for a title, so a course keeps its cover. */
export function getCoverChoices(title: string): { isDeep: boolean; pattern: number } {
  const hash = Array.from(title).reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);

  // The lowest bits barely differ between similar titles.
  return { isDeep: ((hash >>> 9) & 1) === 1, pattern: (hash >>> 10) % 4 };
}

export function getCoverColors(category: string, isDeep: boolean): CoverColors {
  const shift = HUE_SHIFTS[category] ?? 0;
  const light = mix(0.85, 0.09, shift);
  const deep = mix(0.37, 0.1, shift);
  // From the other side of the theme's hue, so that it stands out.
  const pop = mix(isDeep ? 0.78 : 0.68, 0.15, shift > 0 ? shift - 60 : shift + 60);

  return { ground: isDeep ? deep : light, shape: isDeep ? light : deep, tone: isDeep ? light : deep, pop, ink: "#1d1829", paper: "#ffffff" };
}
