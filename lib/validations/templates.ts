import { z } from "zod";

import { CERTIFICATE_TEMPLATE_IDS, COVER_TEMPLATE_IDS } from "@/lib/constants/templates";
import { findColorProblem } from "@/lib/utils/certificate-colors";

import { isoDate } from "./common";

/** Null draws a cover that fits the category. Courses made before templates existed have none. */
export const coverTemplateSchema = z.enum(COVER_TEMPLATE_IDS).nullable().default(null);
export const certificateTemplateSchema = z.enum(CERTIFICATE_TEMPLATE_IDS).default("marker");

const color = z.string().regex(/^#[0-9a-f]{6}$/i, "Choose a color");

/** What an organization's own template changes about a ready-made design. */
export const certificateStyleSchema = z.object({
  colors: z.object({ main: color, second: color, paper: color, ink: color }),
  heading: z.string().trim().min(3, "Enter a heading").max(60, "Keep it under 60 characters"),
  statement: z.string().trim().min(3, "Enter a sentence").max(120, "Keep it under 120 characters"),
});
export type CertificateStyle = z.infer<typeof certificateStyleSchema>;

export const templateInput = certificateStyleSchema
  .extend({
    name: z.string().trim().min(2, "Enter a name").max(60, "Keep it under 60 characters"),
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
