"use client";

import { useMutation } from "@tanstack/react-query";

import { coursePath } from "@/features/courses/api";
import { useCourseUpdated } from "@/features/courses/mutations";
import { apiRequest } from "@/lib/api/client";
import { courseDetailSchema } from "@/lib/validations/course";

export type Decision = "approve" | "send_back" | "comment";

export function useReviewCourse(id: string) {
  return useMutation({
    mutationFn: (body: { decision: Decision; comment: string }) =>
      apiRequest(`${coursePath(id)}/reviews`, { method: "POST", body, schema: courseDetailSchema }),
    onSuccess: useCourseUpdated(),
  });
}
