/** Ready-made course covers. The drawings are in `features/courses/cover-templates.tsx`. */
export const COVER_TEMPLATES = [
  { id: "scales", name: "Scales" },
  { id: "policy", name: "Approved policy" },
  { id: "padlock", name: "Padlock" },
  { id: "laptop", name: "Safe laptop" },
  { id: "fire", name: "Fire safety" },
  { id: "hard-hat", name: "Hard hat" },
  { id: "team", name: "Team" },
  { id: "messages", name: "Kind words" },
  { id: "headset", name: "Headset" },
  { id: "rating", name: "Star rating" },
  { id: "gears", name: "Gears" },
  { id: "workflow", name: "Workflow" },
  { id: "idea", name: "Bright idea" },
  { id: "target", name: "Target" },
  { id: "growth", name: "Growth" },
  { id: "launch", name: "Launch" },
  { id: "handbook", name: "Handbook" },
  { id: "calendar", name: "Calendar" },
] as const;

export type CoverTemplateId = (typeof COVER_TEMPLATES)[number]["id"];
export const COVER_TEMPLATE_IDS = COVER_TEMPLATES.map(({ id }) => id);

/** Certificate designs. Their colors and shapes are in `features/certificates/designs.ts`. */
export const CERTIFICATE_TEMPLATES = [
  { id: "marker", name: "Highlighter" },
  { id: "classic", name: "Classic frame" },
  { id: "banner", name: "Banner" },
  { id: "corners", name: "Corners" },
  { id: "night", name: "Night sky" },
  { id: "simple", name: "Simple" },
] as const;

export type CertificateTemplateId = (typeof CERTIFICATE_TEMPLATES)[number]["id"];

export interface DesignColors {
  main: string;
  second: string;
  paper: string;
  /** The names and other large text. */
  ink: string;
}

/** The colors that each design starts with, and that a template can replace. */
export const DESIGN_COLORS: Record<CertificateTemplateId, DesignColors> = {
  marker: { main: "#35215f", second: "#ffcf3d", paper: "#ffffff", ink: "#1d1829" },
  classic: { main: "#1f3a5f", second: "#a9713a", paper: "#fffdf9", ink: "#1b2a41" },
  banner: { main: "#0f5f59", second: "#5eead4", paper: "#ffffff", ink: "#10302d" },
  corners: { main: "#14603c", second: "#2f9e68", paper: "#ffffff", ink: "#14261c" },
  night: { main: "#1a2850", second: "#8ec5ff", paper: "#111a33", ink: "#ffffff" },
  simple: { main: "#a3123a", second: "#e7b7c4", paper: "#ffffff", ink: "#221a1d" },
};

/** The wording of the ready-made designs. */
export const CERTIFICATE_TEXT = {
  heading: "Certificate of completion",
  statement: "has completed the course and passed its assessment",
};
export const CERTIFICATE_TEMPLATE_IDS = CERTIFICATE_TEMPLATES.map(({ id }) => id);
