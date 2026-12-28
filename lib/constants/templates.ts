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
export const CERTIFICATE_TEMPLATE_IDS = CERTIFICATE_TEMPLATES.map(({ id }) => id);
