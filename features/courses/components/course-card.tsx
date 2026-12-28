import { Sparkles } from "lucide-react";
import Link from "next/link";

import { LessonTrack } from "@/components/design-system/lesson-track";
import { formatMinutes, formatRelative, plural } from "@/lib/utils/format";
import type { CourseSummary } from "@/lib/validations/course";

import { CourseCover } from "./course-cover";
import { CourseStatus } from "./course-status";

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

export function CourseCard({ course, href }: { course: CourseSummary; href: string }) {
  const lessons = sum(course.lessonsPerModule);

  return (
    <article className="surface group relative flex flex-col overflow-hidden card-pop rounded-2xl">
      <CourseCover title={course.title} category={course.category} thumbnailAssetId={course.thumbnailAssetId} coverTemplate={course.coverTemplate} className="aspect-[5/2]" />
      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <CourseStatus status={course.status} />
          {course.source === "ai" ? (
            <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
              <Sparkles aria-hidden className="size-3.5" /> Drafted with AI
            </span>
          ) : null}
        </div>
        <div className="flex-1 space-y-1">
          <h2 className="text-[0.9375rem] leading-snug font-semibold">
            <Link href={href} className="outline-none after:absolute after:inset-0">
              {course.title}
            </Link>
          </h2>
          <p className="line-clamp-2 text-sm text-muted-foreground">{course.description || "No description yet"}</p>
        </div>
        <LessonTrack modules={course.lessonsPerModule} label={`${plural(lessons, "activity", "activities")} in ${plural(course.lessonsPerModule.length, "module")}`} />
        <p className="flex flex-wrap justify-between gap-x-3 text-[0.8125rem] text-muted-foreground">
          <span>
            {plural(lessons, "activity", "activities")}, {formatMinutes(course.minutes)}
          </span>
          <span>
            {course.authorName}, {formatRelative(course.updatedAt)}
          </span>
        </p>
      </div>
    </article>
  );
}
