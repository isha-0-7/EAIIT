"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { CourseDetail } from "@/lib/validations/course";

import { createCourse, publishCourse, startVersion, submitCourse, uploadAsset } from "./api";
import { courseQueries } from "./queries";

/** Stores the updated course and refreshes everything that lists courses. */
export function useCourseUpdated() {
  const queryClient = useQueryClient();

  return (course: CourseDetail) => {
    queryClient.setQueryData(courseQueries.detail(course.id).queryKey, course);

    // Not awaited: the course itself is already up to date.
    for (const queryKey of [
      courseQueries.lists(),
      courseQueries.stats().queryKey,
      courseQueries.reviews(),
      ["catalog"],
      ["dashboard"],
      ["audit"],
      ["notifications"],
    ]) {
      void queryClient.invalidateQueries({ queryKey });
    }
  };
}

export function useCreateCourse() {
  return useMutation({ mutationFn: createCourse, onSuccess: useCourseUpdated() });
}

export function useSubmitCourse() {
  return useMutation({ mutationFn: submitCourse, onSuccess: useCourseUpdated() });
}

export function usePublishCourse() {
  return useMutation({ mutationFn: publishCourse, onSuccess: useCourseUpdated() });
}

export function useStartVersion() {
  return useMutation({ mutationFn: startVersion, onSuccess: useCourseUpdated() });
}

export function useUploadAsset() {
  return useMutation({ mutationFn: uploadAsset });
}
