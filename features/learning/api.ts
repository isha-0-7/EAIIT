import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { assignmentSchema, catalogCourseSchema } from "@/lib/validations/learning";

/** The signed-in learner's own assignments. */
export function getMyAssignments(signal: AbortSignal) {
  return apiRequest("/learning/assignments", { schema: z.array(assignmentSchema), signal });
}

export function getCatalog(signal: AbortSignal) {
  return apiRequest("/catalog", { schema: z.array(catalogCourseSchema), signal });
}

export const assignmentPath = (id: string) => `/learning/assignments/${encodeURIComponent(id)}`;
