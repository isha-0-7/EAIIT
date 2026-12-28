"use client";

import { UserRoundCheck } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useCan } from "@/features/users/queries";
import type { CourseDetail } from "@/lib/validations/course";

import { AssignDrawer } from "./assign-drawer";

interface AssignCourseButtonProps {
  course: CourseDetail;
  variant?: "default" | "outline";
}

/** Assigns this course. Shows nothing until it's approved, or to people who may not assign. */
export function AssignCourseButton({ course, variant = "default" }: AssignCourseButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const canAssign = useCan("assignments:create");

  if (!canAssign || (course.status !== "approved" && !course.versions.length)) return null;

  return (
    <>
      <Button variant={variant} onClick={() => setIsOpen(true)}>
        <UserRoundCheck /> Assign to learners
      </Button>
      <AssignDrawer open={isOpen} course={course} onClose={() => setIsOpen(false)} />
    </>
  );
}
