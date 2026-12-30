import { z } from "zod";

import { TEXT_LIMITS } from "@/lib/constants/limits";
import { CERTIFICATE_TEMPLATE_IDS, COVER_TEMPLATE_IDS } from "@/lib/constants/templates";
import { findColorProblem } from "@/lib/utils/certificate-colors";

import { isoDate } from "./common";
import { lineText } from "./text";

/** Null draws a cover that fits the category. Courses made before templates existed have none. */
export const coverTemplateSchema = z.enum(COVER_TEMPLATE_IDS).nullable().default(null);
export const certificateTemplateSchema = z.enum(CERTIFICATE_TEMPLATE_IDS).default("marker");

const color = z.string().regex(/^#[0-9a-f]{6}$/i, "Choose a color");

/** What an organization's own template changes about a ready-made design. */
export const certificateStyleSchema = z.object({
  colors: z.object({ main: color, second: color, paper: color, ink: color }),
  heading: z.string(),
  statement: z.string(),
});
export type CertificateStyle = z.infer<typeof certificateStyleSchema>;

export const templateInput = certificateStyleSchema
  .extend({
    heading: lineText({ message: "Enter a heading of at least 3 characters", min: 3, max: TEXT_LIMITS.template }),
    statement: lineText({ message: "Enter a sentence of at least 3 characters", min: 3 }),
    name: lineText({ message: "Enter a name of at least 2 characters", min: 2, max: TEXT_LIMITS.template }),
    base: z.enum(CERTIFICATE_TEMPLATE_IDS),
  })
  .superRefine(({ base, colors }, context) => {
    const problem = findColorProblem(base, colors);
    if (problem) context.addIssue({ code: "custom", path: ["colors", problem.color], message: problem.message });
  });
export type TemplateInput = z.infer<typeof templateInput>;

export const customTemplateSchema = certificateStyleSchema.extend({
  id: z.string(),
  name: z.string(),
  base: z.enum(CERTIFICATE_TEMPLATE_IDS),
  /** New courses start with it. */
  isDefault: z.boolean(),
  /** How many courses use it. */
  courseCount: z.number(),
  updatedAt: isoDate,
  updatedByName: z.string(),
});
export type CustomTemplate = z.infer<typeof customTemplateSchema>;
