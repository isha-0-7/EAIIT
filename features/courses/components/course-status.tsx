import { StatusBadge, type Tone } from "@/components/design-system/status-badge";
import type { CourseStatus as Status } from "@/lib/validations/course";

export const COURSE_STATUS: Record<Status, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "neutral" },
  in_review: { label: "In review", tone: "info" },
  changes_requested: { label: "Changes requested", tone: "warning" },
  approved: { label: "Approved", tone: "primary" },
  published: { label: "Published", tone: "success" },
};

export function CourseStatus({ status }: { status: Status }) {
  const { label, tone } = COURSE_STATUS[status];

  return <StatusBadge tone={tone}>{label}</StatusBadge>;
}
