"use client";

import Link from "next/link";

import { Panel } from "@/components/design-system/panel";
import { Notice } from "@/components/feedback/notice";
import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { buttonVariants } from "@/components/ui/button";
import { CertificateArt } from "@/features/certificates/components/certificate-art";
import { CoursePreview } from "@/features/courses/components/course-preview";
import { CourseStatus } from "@/features/courses/components/course-status";
import { ReviewHistory } from "@/features/courses/components/review-history";
import { useCourse } from "@/features/courses/queries";
import { AssignCourseButton } from "@/features/enrollments/components/assign-course-button";
import type { CourseDetail } from "@/lib/validations/course";

import { DecisionPanel } from "./decision-panel";
import { CourseReviewSkeleton } from "./review-skeleton";

export function CourseReview({ id }: { id: string }) {
  return <QueryView query={useCourse(id)} skeleton={<CourseReviewSkeleton />}>{(course) => <Review course={course} />}</QueryView>;
}

function Review({ course }: { course: CourseDetail }) {
  const isOpen = course.status === "in_review";

  return (
    <div className="space-y-6">
      <PageHeader
        title={course.title}
        crumbs={[{ label: "Review queue", href: "/review" }]}
        description={course.description}
        meta={<CourseStatus status={course.status} />}
      />
      {isOpen && course.source === "ai" ? (
        <Notice tone="warning" title="AI wrote the first draft of this course">
          Check facts, figures and policy references against the source document before you approve it.
        </Notice>
      ) : null}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <CoursePreview content={course.content} />
        <div className="space-y-6 xl:sticky xl:top-6">
          {isOpen ? (
            <DecisionPanel course={course} />
          ) : (
            <Panel
              title={course.status === "approved" ? "Approved" : "This review is closed"}
              description={course.status === "approved" ? "You can assign it to learners now." : undefined}
            >
              <div className="flex flex-wrap gap-2">
                <AssignCourseButton course={course} />
                <Link href={`/courses?course=${course.id}`} className={buttonVariants({ variant: "outline" })}>
                  Open the course
                </Link>
              </div>
            </Panel>
          )}
          {course.description ? (
            <Panel title="Description">
              <p className="text-sm">{course.description}</p>
            </Panel>
          ) : null}
          <Panel title="Certificate">
            <CertificateArt template={course.content.certificateTemplate} hasLines role="img" aria-label="Certificate design" aria-hidden={false} className="w-full rounded-lg border" />
          </Panel>
          <Panel title="Review history">
            <ReviewHistory events={course.reviews} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
