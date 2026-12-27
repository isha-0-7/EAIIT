import { StatusBadge } from "@/components/design-system/status-badge";
import { formatRelative } from "@/lib/utils/format";
import type { ActivityResponse } from "@/lib/validations/activity-responses";

import { FileCard } from "./resource-activities";

interface SubmissionProps {
  response: ActivityResponse;
  maxPoints: number;
  /** Shows who handed it in, for the course team. */
  showName?: boolean;
  children?: React.ReactNode;
}

/** Work that a learner handed in, with its grade. */
export function Submission({ response, maxPoints, showName = false, children }: SubmissionProps) {
  const { data, at, userName } = response;
  if (data.type !== "assignment") return null;
  const { text, files, grade } = data;

  return (
    <article className="space-y-3 rounded-xl border p-4 text-sm">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <p>
          {showName ? <span className="font-semibold">{userName}</span> : <span className="font-semibold">Handed in</span>}{" "}
          <span className="text-muted-foreground">{formatRelative(at)}</span>
        </p>
        {grade ? (
          <StatusBadge tone={grade.passed ? "success" : "warning"}>
            {grade.points} of {maxPoints}, {grade.passed ? "passed" : "needs changes"}
          </StatusBadge>
        ) : (
          <StatusBadge tone="info">Waiting for a grade</StatusBadge>
        )}
      </header>
      {text ? <p className="break-words whitespace-pre-line">{text}</p> : null}
      {files.map((file) => (
        <FileCard key={file.id} file={file} />
      ))}
      {grade?.comment ? (
        <p className="rounded-xl bg-muted px-3 py-2 break-words whitespace-pre-line">
          <span className="font-semibold">{grade.byName}:</span> {grade.comment}
        </p>
      ) : null}
      {children}
    </article>
  );
}
