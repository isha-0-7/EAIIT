import Link from "next/link";

import { DetailList } from "@/components/data-display/detail-list";
import { Notice } from "@/components/feedback/notice";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CourseCover } from "@/features/courses/components/course-cover";
import { formatDate, formatMinutes, plural } from "@/lib/utils/format";
import type { CatalogCourse } from "@/lib/validations/learning";

export function CourseSheet({ course, onClose }: { course: CatalogCourse | null; onClose: () => void }) {
  return (
    <Sheet open={course !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="gap-0 overflow-y-auto data-[side=right]:w-full sm:data-[side=right]:max-w-md">
        {course ? (
          <>
            <CourseCover title={course.title} category={course.category} thumbnailAssetId={course.thumbnailAssetId} coverTemplate={course.coverTemplate} className="aspect-[2/1] shrink-0" />
            <SheetHeader className="gap-2 p-5">
              <SheetTitle className="text-xl leading-snug font-bold">{course.title}</SheetTitle>
              <SheetDescription className="text-[0.9375rem]">{course.description}</SheetDescription>
            </SheetHeader>
            <div className="space-y-6 px-5 pb-8">
              {course.assignmentId ? (
                <Link href={`/player?assignment=${course.assignmentId}`} className={buttonVariants({ size: "lg", className: "w-full" })}>
                  Open course
                </Link>
              ) : (
                <Notice>Ask your administrator if you want to take this course.</Notice>
              )}
              <section>
                <h3 className="mb-2 font-semibold">What it covers</h3>
                <ol className="space-y-2 text-sm">
                  {course.moduleTitles.map((title, i) => (
                    <li key={i} className="flex justify-between gap-3 rounded-lg bg-muted px-3 py-2.5">
                      <span>{title}</span>
                      <span className="shrink-0 text-muted-foreground">{plural(course.lessonsPerModule[i] ?? 0, "activity", "activities")}</span>
                    </li>
                  ))}
                </ol>
              </section>
              <DetailList
                items={[
                  { label: "Length", value: formatMinutes(course.minutes) },
                  { label: "Quiz", value: `${plural(course.questionCount, "question")}, pass mark ${course.passMark}%` },
                  { label: "Published", value: `${formatDate(course.publishedAt)}, version ${course.versionNumber}` },
                ]}
              />
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
