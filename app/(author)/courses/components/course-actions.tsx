"use client";

import { ClipboardCheck, CopyPlus, Pencil, Rocket, Send } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { usePublishCourse, useStartVersion, useSubmitCourse } from "@/features/courses/mutations";
import { AssignCourseButton } from "@/features/enrollments/components/assign-course-button";
import { useCan } from "@/features/users/queries";
import { getErrorMessage } from "@/lib/api/types";
import type { CourseDetail } from "@/lib/validations/course";

const onError = (error: Error) => toast.error(getErrorMessage(error), { duration: 10_000 });

/** Offers only what this person may do at this stage. */
export function CourseActions({ course }: { course: CourseDetail }) {
  const router = useRouter();
  const [isPublishing, setIsPublishing] = useState(false);
  const canWrite = useCan("courses:write");
  const canReview = useCan("courses:review");
  const canPublish = useCan("courses:publish");
  const submit = useSubmitCourse();
  const publish = usePublishCourse();
  const startVersion = useStartVersion();
  const { id, status } = course;
  const isEditable = status === "draft" || status === "changes_requested";

  return (
    <>
      {canWrite && isEditable ? (
        <>
          <Link href={`/editor?course=${id}`} className={buttonVariants({ variant: "outline" })}>
            <Pencil /> Edit
          </Link>
          <Button
            disabled={submit.isPending}
            onClick={() => submit.mutate(id, { onSuccess: () => toast.success("Submitted for review"), onError })}
          >
            <Send /> Submit for review
          </Button>
        </>
      ) : null}
      {canWrite && status === "published" ? (
        <Button
          variant="outline"
          disabled={startVersion.isPending}
          onClick={() => startVersion.mutate(id, { onSuccess: () => router.push(`/editor?course=${id}`), onError })}
        >
          <CopyPlus /> Create new version
        </Button>
      ) : null}
      {canReview && status === "in_review" ? (
        <Link href={`/review?course=${id}`} className={buttonVariants()}>
          <ClipboardCheck /> Review
        </Link>
      ) : null}
      <AssignCourseButton course={course} variant={status === "published" ? "default" : "outline"} />
      {canPublish && status === "approved" ? (
        <Button onClick={() => setIsPublishing(true)}>
          <Rocket /> Publish
        </Button>
      ) : null}
      <ConfirmDialog
        open={isPublishing}
        onOpenChange={setIsPublishing}
        title={`Publish version ${course.workingVersion}?`}
        description="It becomes available to assign. A published version can't be changed, so later edits create a new version."
        confirmLabel="Publish"
        isPending={publish.isPending}
        onConfirm={() =>
          publish.mutate(id, {
            onSuccess: () => toast.success(`${course.title} published`),
            onError,
            onSettled: () => setIsPublishing(false),
          })
        }
      />
    </>
  );
}
