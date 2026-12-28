import Link from "next/link";

import { LessonTrack } from "@/components/design-system/lesson-track";
import { buttonVariants } from "@/components/ui/button";
import { CourseCover } from "@/features/courses/components/course-cover";
import { formatDate, formatMinutes } from "@/lib/utils/format";
import type { Assignment } from "@/lib/validations/learning";

import { AssignmentStatus, DueBadge } from "./assignment-status";

/** Where the learner should go next in this course. */
export function getNextStep(assignment: Assignment): { href: string; label: string } {
  const { id, status, completedLessons, totalLessons } = assignment;
  if (status === "completed") return { href: `/player?assignment=${id}`, label: "Review course" };
  if (completedLessons >= totalLessons) return { href: `/quiz?assignment=${id}`, label: "Take the quiz" };

  return { href: `/player?assignment=${id}`, label: status === "not_started" ? "Start course" : "Continue" };
}

export function AssignmentCard({ assignment }: { assignment: Assignment }) {
  const { href, label } = getNextStep(assignment);

  return (
    <article className="surface relative flex flex-col overflow-hidden card-pop rounded-2xl">
      <CourseCover title={assignment.courseTitle} category={assignment.category} thumbnailAssetId={assignment.thumbnailAssetId} coverTemplate={assignment.coverTemplate} className="aspect-[5/2]" />
      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <div className="flex flex-wrap gap-2">
          {assignment.status === "completed" ? <AssignmentStatus status="completed" /> : <DueBadge assignment={assignment} />}
        </div>
        <div className="flex-1 space-y-1">
          <h3 className="text-[0.9375rem] leading-snug font-semibold">
            <Link href={href} className="outline-none after:absolute after:inset-0">
              {assignment.courseTitle}
            </Link>
          </h3>
          <p className="text-sm text-muted-foreground">
            {formatMinutes(assignment.minutes)}
            {assignment.completedAt ? `, completed ${formatDate(assignment.completedAt)}` : ""}
          </p>
        </div>
        <LessonTrack modules={assignment.lessonsPerModule} completed={assignment.completedLessons} />
        <p className="flex flex-wrap items-center justify-between gap-2 text-[0.8125rem]">
          <span className="text-muted-foreground">
            {assignment.completedLessons} of {assignment.totalLessons} activities
          </span>
          <span className={buttonVariants({ variant: "outline", size: "sm" })}>{label}</span>
        </p>
      </div>
    </article>
  );
}
