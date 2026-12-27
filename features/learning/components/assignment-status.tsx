import { CircleCheck, Clock } from "lucide-react";

import { StatusBadge } from "@/components/design-system/status-badge";
import { daysUntil, formatDue } from "@/lib/utils/format";
import type { Assignment } from "@/lib/validations/learning";

const DUE_SOON_DAYS = 7;

export function AssignmentStatus({ status }: Pick<Assignment, "status">) {
  if (status === "completed") return <StatusBadge tone="success" icon={CircleCheck}>Completed</StatusBadge>;

  return status === "in_progress" ? <StatusBadge tone="info">In progress</StatusBadge> : <StatusBadge>Not started</StatusBadge>;
}

/** The due date, colored by how close it is. */
export function DueBadge({ assignment }: { assignment: Pick<Assignment, "dueDate" | "status"> }) {
  if (assignment.status === "completed") return null;
  const days = daysUntil(assignment.dueDate);

  return (
    <StatusBadge tone={days < 0 ? "critical" : days <= DUE_SOON_DAYS ? "warning" : "neutral"} icon={Clock}>
      {formatDue(assignment.dueDate)}
    </StatusBadge>
  );
}
