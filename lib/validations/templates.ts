import { z } from "zod";

import { CERTIFICATE_TEMPLATE_IDS, COVER_TEMPLATE_IDS } from "@/lib/constants/templates";

/** Null draws a cover that fits the category. Courses made before templates existed have none. */
export const coverTemplateSchema = z.enum(COVER_TEMPLATE_IDS).nullable().default(null);
export const certificateTemplateSchema = z.enum(CERTIFICATE_TEMPLATE_IDS).default("marker");
