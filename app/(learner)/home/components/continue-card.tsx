import { Play } from "lucide-react";
import Link from "next/link";

import { LessonTrack } from "@/components/design-system/lesson-track";
import { buttonVariants } from "@/components/ui/button";
import { CourseCover } from "@/features/courses/components/course-cover";
import { getNextStep } from "@/features/learning/components/assignment-card";
import { DueBadge } from "@/features/learning/components/assignment-status";
import type { Assignment } from "@/lib/validations/learning";

/** The one thing to do next. */
export function ContinueCard({ assignment }: { assignment: Assignment }) {
  const { href, label } = getNextStep(assignment);

  return (
    <section aria-label="Up next" className="surface grid overflow-hidden rounded-3xl md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)]">
      <CourseCover title={assignment.courseTitle} category={assignment.category} thumbnailAssetId={assignment.thumbnailAssetId} coverTemplate={assignment.coverTemplate} className="aspect-[5/2] md:aspect-auto md:min-h-72" />
      <div className="flex flex-col justify-center gap-5 p-5 sm:p-8">
        <DueBadge assignment={assignment} />
        <div className="space-y-2">
          <h2 className="text-2xl leading-tight font-bold tracking-tight sm:text-[1.75rem]">{assignment.courseTitle}</h2>
          <p className="line-clamp-3 max-w-prose text-muted-foreground">{assignment.courseDescription}</p>
        </div>
        <div className="space-y-2">
          <LessonTrack modules={assignment.lessonsPerModule} completed={assignment.completedLessons} size="md" />
          <p className="text-sm text-muted-foreground">
            {assignment.completedLessons} of {assignment.totalLessons} activities complete
          </p>
        </div>
        <Link href={href} className={buttonVariants({ size: "lg", className: "w-full sm:w-fit" })}>
          <Play /> {label}
        </Link>
      </div>
    </section>
  );
}
