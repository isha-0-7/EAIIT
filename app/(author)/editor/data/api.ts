import { z } from "zod";

import { coursePath } from "@/features/courses/api";
import { apiRequest } from "@/lib/api/client";
import { isoDate } from "@/lib/validations/common";
import type { CourseContent } from "@/lib/validations/course";

const savedSchema = z.object({ revision: z.number(), updatedAt: isoDate });

export function saveDraft(courseId: string, content: CourseContent, revision: number) {
  return apiRequest(`${coursePath(courseId)}/draft`, {
    method: "PUT",
    body: { content, revision },
    schema: savedSchema,
  });
}
