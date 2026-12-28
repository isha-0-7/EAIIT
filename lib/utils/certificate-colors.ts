import { DESIGN_COLORS, type CertificateTemplateId, type DesignColors } from "@/lib/constants/templates";

import { getContrast } from "./contrast";

const READABLE = 4.5;

/** The heading's color in the ready-made designs, and the color it follows in a template. */
const HEADINGS: Record<CertificateTemplateId, { color: string; follows: "main" | "second" | "banner" }> = {
  marker: { color: "#35215f", follows: "main" },
  classic: { color: "#8a5528", follows: "second" },
  banner: { color: "#ffffff", follows: "banner" },
  corners: { color: "#14603c", follows: "main" },
  night: { color: "#8ec5ff", follows: "second" },
  simple: { color: "#a3123a", follows: "main" },
};

export function getHeadingColor(base: CertificateTemplateId, colors: DesignColors): string {
  const { color, follows } = HEADINGS[base];
  const source = follows === "banner" ? "main" : follows;
  if (colors[source] === DESIGN_COLORS[base][source]) return color;
  // White or black, whichever stands out more on the banner.
  if (follows === "banner") return getContrast("#ffffff", colors.main) >= getContrast("#000000", colors.main) ? "#ffffff" : "#000000";

  return colors[follows];
}

interface ColorProblem {
  color: keyof DesignColors;
  message: string;
}

/** Finds text that would be hard to read. */
export function findColorProblem(base: CertificateTemplateId, colors: DesignColors): ColorProblem | null {
  if (Object.values(colors).some((color) => !/^#[0-9a-f]{6}$/i.test(color))) return null;
  // The shapes of this design lie behind long names.
  const behind = base === "night" ? [colors.paper, colors.main] : [colors.paper];
  if (behind.some((color) => getContrast(colors.ink, color) < READABLE)) {
    return { color: "ink", message: "The text is hard to read on this background. Choose a stronger contrast." };
  }
  const { follows } = HEADINGS[base];
  if (follows === "banner") return null;
  const heading = getHeadingColor(base, colors);
  const isMarked = base === "marker" && getContrast(heading, colors.second) < READABLE;
  if (isMarked || getContrast(heading, colors.paper) < READABLE) {
    return { color: follows, message: "The heading is hard to read in this color. Choose a stronger contrast." };
  }

  return null;
}
