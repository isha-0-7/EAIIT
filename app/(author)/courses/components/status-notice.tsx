import { Notice } from "@/components/feedback/notice";
import type { CourseDetail } from "@/lib/validations/course";

/** Says what happens next with this course, and who has to act. */
export function StatusNotice({ course }: { course: CourseDetail }) {
  const { status, publishedVersion, reviews } = course;
  const sentBack = reviews.find((event) => event.type === "sent_back");
  const live = publishedVersion
    ? ` Version ${publishedVersion} stays available to learners in the meantime.`
    : "";

  if (status === "changes_requested") {
    return (
      <Notice tone="warning" title={`${sentBack?.actorName ?? "The reviewer"} asked for changes`}>
        {sentBack?.comment}
      </Notice>
    );
  }
  if (status === "in_review") {
    return <Notice title="Waiting for a reviewer">The course is locked until the review is done.{live}</Notice>;
  }
  if (status === "approved") {
    return <Notice tone="success" title="Approved and ready to publish">Publishing makes it available to assign.{live}</Notice>;
  }
  if (status === "draft" && publishedVersion) {
    return <Notice title={`You're working on version ${course.workingVersion}`}>{live.trim()}</Notice>;
  }

  return null;
}
