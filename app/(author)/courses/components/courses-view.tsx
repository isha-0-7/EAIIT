"use client";

import { useUrlState } from "@/lib/utils/use-url-state";

import { CourseDetails } from "./course-details";
import { CourseList } from "./course-list";

/** `?course=` opens one course. Without it, the list is shown. */
export function CoursesView() {
  const id = useUrlState().get("course");

  return id ? <CourseDetails key={id} id={id} /> : <CourseList />;
}
