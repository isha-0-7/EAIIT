"use client";

import { ChevronRight, ClipboardCheck } from "lucide-react";
import Link from "next/link";

import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryView } from "@/components/feedback/query-view";
import { PanelSkeleton, RowsSkeleton } from "@/components/feedback/skeletons";
import { buttonVariants } from "@/components/ui/button";
import { CourseCover } from "@/features/courses/components/course-cover";
import { useCourses } from "@/features/courses/queries";
import { formatRelative } from "@/lib/utils/format";

const MAX_ROWS = 4;

/** The courses that wait longest. The review queue has all of them. */
export function WaitingPanel() {
  const query = useCourses({ status: "in_review", sort: "submittedAt", pageSize: MAX_ROWS });

  return (
    <QueryView query={query} skeleton={<PanelSkeleton><RowsSkeleton /></PanelSkeleton>}>
      {({ results }) => (
        <Panel flush title="Waiting for you" description="Oldest first" action={<Link href="/review" className={buttonVariants({ variant: "outline", size: "sm" })}>Open the queue</Link>}>
          {results.length ? (
            <ul className="divide-y border-t">
              {results.map((course) => (
                <li key={course.id}>
                  <Link href={`/review?course=${course.id}`} className="flex items-center gap-4 px-4 py-3 outline-none hover:bg-accent/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset sm:px-5">
                    <CourseCover title={course.title} category={course.category} thumbnailAssetId={course.thumbnailAssetId} coverTemplate={course.coverTemplate} className="h-11 w-16 shrink-0 rounded-lg" />
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="block font-semibold">{course.title}</span>
                      <span className="block text-muted-foreground">
                        By {course.authorName}{course.submittedAt ? `, submitted ${formatRelative(course.submittedAt)}` : ""}
                      </span>
                    </span>
                    <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={ClipboardCheck} title="Nothing to review" description="You'll be notified when an author submits a course." className="py-8" />
          )}
        </Panel>
      )}
    </QueryView>
  );
}
