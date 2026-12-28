const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function getLuminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = channels(hex).map((value) => {
    const share = value / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast of two `#rrggbb` colors, from 1 to 21. Text needs 4.5. */
export function getContrast(a: string, b: string): number {
  const [light = 0, dark = 0] = [getLuminance(a), getLuminance(b)].sort((x, y) => y - x);

  return (light + 0.05) / (dark + 0.05);
}

/** `amount` of the second color in the first, from 0 to 1. */
export function mixColors(a: string, b: string, amount: number): string {
  const other = channels(b);

  return `#${channels(a).map((value, i) => Math.round(value + ((other[i] ?? 0) - value) * amount).toString(16).padStart(2, "0")).join("")}`;
}
