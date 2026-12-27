"use client";

import { useUrlState } from "@/lib/utils/use-url-state";

import { CourseReview } from "./course-review";
import { ReviewQueue } from "./review-queue";

/** `?course=` opens one review. Without it, the queue is shown. */
export function ReviewView() {
  const id = useUrlState().get("course");

  return id ? <CourseReview key={id} id={id} /> : <ReviewQueue />;
}
