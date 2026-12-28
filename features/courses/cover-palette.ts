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

/** Each category keeps one hue, in a light and a deep tone. */
const HUES: Record<string, { light: string; deep: string; pop: string }> = {
  Compliance: { light: "#ffcf3d", deep: "#43307f", pop: "#ff8f6b" },
  "Information security": { light: "#9cc8f7", deep: "#1d4f9c", pop: "#ffcf3d" },
  "Health and safety": { light: "#ffa07f", deep: "#a33a1d", pop: "#ffcf3d" },
  "People and culture": { light: "#f6acc9", deep: "#8a2b5b", pop: "#ffcf3d" },
  "Customer service": { light: "#a3dfb8", deep: "#17634a", pop: "#ff8f6b" },
  Operations: { light: "#c6b6f7", deep: "#4b35a0", pop: "#ffcf3d" },
};
const FALLBACK = { light: "#cfd3dc", deep: "#454c5c", pop: "#ffcf3d" };

/** Always the same for a title, so a course keeps its cover. */
export function getCoverChoices(title: string): { isDeep: boolean; pattern: number } {
  const hash = Array.from(title).reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);

  // The lowest bits barely differ between similar titles.
  return { isDeep: ((hash >>> 9) & 1) === 1, pattern: (hash >>> 10) % 4 };
}

export function getCoverColors(category: string, isDeep: boolean): CoverColors {
  const { light, deep, pop } = HUES[category] ?? FALLBACK;

  return { ground: isDeep ? deep : light, shape: isDeep ? light : deep, tone: isDeep ? light : deep, pop, ink: "#1d1829", paper: "#ffffff" };
}
