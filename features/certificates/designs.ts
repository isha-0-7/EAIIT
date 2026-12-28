import { DESIGN_COLORS, type CertificateTemplateId, type DesignColors } from "@/lib/constants/templates";
import { getHeadingColor } from "@/lib/utils/certificate-colors";
import { getContrast, mixColors } from "@/lib/utils/contrast";
import type { CertificateStyle } from "@/lib/validations/templates";

/** The size every design is drawn in: A4 landscape, in points. */
export const PAGE_WIDTH = 842;
export const PAGE_HEIGHT = 595;

type Point = readonly [x: number, y: number];

export interface CertificateDesign {
  paper: string;
  ink: string;
  muted: string;
  /** Color of “Certificate of completion”. */
  heading: string;
  align: "left" | "center";
  /** Where the text starts and ends, from the left. */
  left: number;
  right: number;
  /** Flat shapes behind the text, measured from the top left. The PDF and the screen share them. */
  shapes: readonly { fill: string; points: readonly Point[] }[];
}

const box = (fill: string, x: number, y: number, width: number, height: number) => ({
  fill,
  points: [[x, y], [x + width, y], [x + width, y + height], [x, y + height]] as const,
});

/** The four sides of a frame. */
const frame = (fill: string, inset: number, size: number) => [
  box(fill, inset, inset, PAGE_WIDTH - inset * 2, size),
  box(fill, inset, PAGE_HEIGHT - inset - size, PAGE_WIDTH - inset * 2, size),
  box(fill, inset, inset, size, PAGE_HEIGHT - inset * 2),
  box(fill, PAGE_WIDTH - inset - size, inset, size, PAGE_HEIGHT - inset * 2),
];

/** The lines of a marked-up page. */
const markerLines = [62, 100, 84, 94, 48, 90, 100, 72].map((width, i) => box("#35215f", 33, 382 + i * 24, width * 1.7, 9));

const CERTIFICATE_DESIGNS: Record<CertificateTemplateId, CertificateDesign> = {
  marker: {
    paper: "#ffffff", ink: "#1d1829", muted: "#625b73", heading: "#35215f", align: "left", left: 292, right: 794,
    shapes: [box("#ffcf3d", 0, 0, 236, PAGE_HEIGHT), ...markerLines, box("#ffcf3d", 288, 89, 208, 10)],
  },
  classic: {
    paper: "#fffdf9", ink: "#1b2a41", muted: "#56627a", heading: "#8a5528", align: "center", left: 96, right: 746,
    shapes: [
      ...frame("#1f3a5f", 20, 12),
      ...frame("#a9713a", 40, 2),
      ...[[40, 40], [762, 40], [40, 515], [762, 515]].map(([x = 0, y = 0]) => box("#a9713a", x + 9, y + 9, 22, 22)),
    ],
  },
  banner: {
    paper: "#ffffff", ink: "#10302d", muted: "#4d6663", heading: "#ffffff", align: "center", left: 80, right: 762,
    shapes: [
      { fill: "#5eead4", points: [[0, 0], [PAGE_WIDTH, 0], [PAGE_WIDTH, 94], [421, 122], [0, 94]] },
      { fill: "#0f5f59", points: [[0, 0], [PAGE_WIDTH, 0], [PAGE_WIDTH, 84], [421, 112], [0, 84]] },
      box("#0f5f59", 0, 579, PAGE_WIDTH, 16),
      box("#5eead4", 0, 573, PAGE_WIDTH, 6),
    ],
  },
  corners: {
    paper: "#ffffff", ink: "#14261c", muted: "#4f6358", heading: "#14603c", align: "left", left: 72, right: 700,
    shapes: [
      { fill: "#bfe5cf", points: [[560, 0], [PAGE_WIDTH, 0], [PAGE_WIDTH, 282]] },
      { fill: "#2f9e68", points: [[640, 0], [PAGE_WIDTH, 0], [PAGE_WIDTH, 202]] },
      { fill: "#14603c", points: [[720, 0], [PAGE_WIDTH, 0], [PAGE_WIDTH, 122]] },
      { fill: "#bfe5cf", points: [[PAGE_WIDTH, 395], [PAGE_WIDTH, PAGE_HEIGHT], [642, PAGE_HEIGHT]] },
      { fill: "#14603c", points: [[PAGE_WIDTH, 485], [PAGE_WIDTH, PAGE_HEIGHT], [732, PAGE_HEIGHT]] },
    ],
  },
  night: {
    paper: "#111a33", ink: "#ffffff", muted: "#b6c2e0", heading: "#8ec5ff", align: "left", left: 72, right: 690,
    shapes: [
      { fill: "#1a2850", points: [[640, 0], [PAGE_WIDTH, 0], [PAGE_WIDTH, PAGE_HEIGHT], [540, PAGE_HEIGHT]] },
      { fill: "#243a75", points: [[740, 0], [PAGE_WIDTH, 0], [PAGE_WIDTH, PAGE_HEIGHT], [690, PAGE_HEIGHT]] },
      box("#8ec5ff", 72, 112, 64, 5),
    ],
  },
  simple: {
    paper: "#ffffff", ink: "#221a1d", muted: "#66595d", heading: "#a3123a", align: "left", left: 80, right: 780,
    shapes: [box("#a3123a", 0, 0, 22, PAGE_HEIGHT), box("#e7b7c4", 28, 0, 5, PAGE_HEIGHT)],
  },
};

/** Shades between the colors that people choose, by the shade they replace. */
const SHADES: Record<string, (colors: DesignColors) => string> = {
  "#bfe5cf": ({ second, paper }) => mixColors(second, paper, 0.7),
  "#243a75": ({ main, second }) => mixColors(main, second, 0.15),
};

/** Text that is softer than the ink, but still easy to read. */
function getMuted({ ink, paper }: DesignColors): string {
  const softer = [0.35, 0.25, 0.15].map((amount) => mixColors(ink, paper, amount));

  return softer.find((color) => getContrast(color, paper) >= 4.5) ?? ink;
}

/** A ready-made design, in the colors of an organization's template if there is one. */
export function getDesign(template: CertificateTemplateId, style: CertificateStyle | null): CertificateDesign {
  const design = CERTIFICATE_DESIGNS[template];
  const original = DESIGN_COLORS[template];
  if (!style) return design;
  const { colors } = style;
  const isSame = (...keys: (keyof DesignColors)[]) => keys.every((key) => colors[key].toLowerCase() === original[key]);
  if (isSame("main", "second", "paper", "ink")) return design;

  return {
    ...design,
    paper: colors.paper,
    ink: colors.ink,
    muted: isSame("ink", "paper") ? design.muted : getMuted(colors),
    heading: getHeadingColor(template, colors),
    shapes: design.shapes.map(({ fill, points }) => ({
      points,
      fill: fill === original.main ? colors.main : fill === original.second ? colors.second : (SHADES[fill]?.(colors) ?? fill),
    })),
  };
}
