"use client";

import { ChevronRight, ClipboardCheck, Sparkles } from "lucide-react";
import Link from "next/link";

import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { CourseCover } from "@/features/courses/components/course-cover";
import { useCourses } from "@/features/courses/queries";
import { formatRelative, plural } from "@/lib/utils/format";
import type { CourseSummary } from "@/lib/validations/course";

import { ReviewQueueSkeleton } from "./review-skeleton";

const PAGE_SIZE = 50;

export function ReviewQueue() {
  const waiting = useCourses({ status: "in_review", sort: "submittedAt", pageSize: PAGE_SIZE });
  const approved = useCourses({ status: "approved", sort: "-updatedAt", pageSize: PAGE_SIZE });

  return (
    <>
      <PageHeader title="Review queue" description="Nothing reaches learners until a person has approved it." />
      <QueryView query={waiting} skeleton={<ReviewQueueSkeleton />}>
        {({ results }) => (
          <Panel flush title="Waiting for review" description="Oldest first">
            {results.length ? (
              <CourseRows courses={results} getHref={(id) => `/review?course=${id}`} />
            ) : (
              <EmptyState icon={ClipboardCheck} title="The queue is empty" description="You'll be notified when an author submits a course." className="py-10" />
            )}
          </Panel>
        )}
      </QueryView>
      {approved.data?.results.length ? (
        <Panel flush title="Approved, not published yet">
          <CourseRows courses={approved.data.results} getHref={(id) => `/courses?course=${id}`} />
        </Panel>
      ) : null}
    </>
  );
}

function CourseRows({ courses, getHref }: { courses: readonly CourseSummary[]; getHref: (id: string) => string }) {
  return (
    <ul className="divide-y border-t">
      {courses.map((course) => (
        <li key={course.id}>
          <Link
            href={getHref(course.id)}
            className="flex items-center gap-4 px-4 py-4 outline-none hover:bg-accent/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset sm:px-5"
          >
            <CourseCover title={course.title} category={course.category} thumbnailAssetId={course.thumbnailAssetId} coverTemplate={course.coverTemplate} className="h-14 w-20 shrink-0 rounded-lg sm:h-16 sm:w-28" />
            <span className="min-w-0 flex-1 text-sm">
              <span className="block text-[0.9375rem] font-semibold">{course.title}</span>
              <span className="block text-muted-foreground">
                Version {course.workingVersion} by {course.authorName}
                {course.submittedAt ? `, submitted ${formatRelative(course.submittedAt)}` : ""}
              </span>
              <span className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                <span>
                  {plural(course.lessonsPerModule.reduce((sum, count) => sum + count, 0), "lesson")}, {plural(course.questionCount, "question")}
                </span>
                {course.source === "ai" ? (
                  <span className="flex items-center gap-1 font-semibold">
                    <Sparkles aria-hidden className="size-3.5" /> Drafted with AI
                  </span>
                ) : null}
              </span>
            </span>
            <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
