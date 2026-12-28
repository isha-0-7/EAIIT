"use client";

import { Pencil, Send } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { Panel } from "@/components/design-system/panel";
import { Notice } from "@/components/feedback/notice";
import { PanelSkeleton } from "@/components/feedback/skeletons";
import { QueryView } from "@/components/feedback/query-view";
import { Button, buttonVariants } from "@/components/ui/button";
import { CoursePreview } from "@/features/courses/components/course-preview";
import { CourseStatus } from "@/features/courses/components/course-status";
import { useSubmitCourse } from "@/features/courses/mutations";
import { useCourse } from "@/features/courses/queries";
import { getErrorMessage } from "@/lib/api/types";
import { formatCompact, formatMoney } from "@/lib/utils/format";
import type { AiJob } from "@/lib/validations/ai";

export function GenerationResult({ job, courseId }: { job: AiJob; courseId: string }) {
  const submit = useSubmitCourse();

  return (
    <QueryView query={useCourse(courseId)} skeleton={<PanelSkeleton actions={2} />}>
      {(course) => {
        const isDraft = course.status === "draft" || course.status === "changes_requested";
        return (
          <div className="space-y-6">
            <Panel>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-2">
                  <CourseStatus status={course.status} />
                  <p className="text-sm text-muted-foreground">
                    {isDraft ? "Saved as a draft in your courses. " : ""}
                    This draft used {formatCompact(job.tokens)} tokens and cost {formatMoney(job.cost)}.
                  </p>
                </div>
                {isDraft ? (
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/editor?course=${course.id}`} className={buttonVariants({ variant: "outline" })}>
                      <Pencil /> Edit draft
                    </Link>
                    <Button
                      disabled={submit.isPending}
                      onClick={() =>
                        submit.mutate(course.id, {
                          onSuccess: () => toast.success("Submitted for review"),
                          onError: (error) => toast.error(getErrorMessage(error)),
                        })
                      }
                    >
                      <Send /> Submit for review
                    </Button>
                  </div>
                ) : (
                  <Link href={`/courses?course=${course.id}`} className={buttonVariants({ variant: "outline" })}>
                    Open the course
                  </Link>
                )}
              </div>
            </Panel>
            {isDraft ? (
              <Notice tone="warning" title="Check this before you submit it">
                AI can get facts wrong. Compare the lessons and quiz answers with your source document.
              </Notice>
            ) : null}
            <CoursePreview content={course.content} />
          </div>
        );
      }}
    </QueryView>
  );
}
