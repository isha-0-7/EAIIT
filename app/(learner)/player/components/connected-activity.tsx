"use client";

import { ErrorState } from "@/components/feedback/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ActivityView } from "@/features/learning/components/activities/activity-view";
import { getErrorMessage } from "@/lib/api/types";
import type { LearnerLesson } from "@/lib/validations/learning";

import { useActivity, useRespond } from "../data/queries";

interface ConnectedActivityProps {
  lesson: LearnerLesson;
  assignmentId: string;
  onReadToEnd: () => void;
}

/** Loads what was already sent, and sends new answers. */
export function ConnectedActivity({ lesson, assignmentId, onReadToEnd }: ConnectedActivityProps) {
  const query = useActivity(assignmentId, lesson.id);
  const respond = useRespond(assignmentId, lesson.id);

  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  if (!query.data) return <Skeleton className="h-56 rounded-xl" />;

  return (
    <ActivityView
      lesson={lesson}
      onReadToEnd={onReadToEnd}
      session={{
        isPreview: false,
        responses: query.data.responses,
        votes: query.data.votes,
        isSending: respond.isPending,
        error: respond.isError ? getErrorMessage(respond.error) : null,
        send: (input, onDone) => {
          if (!respond.isPending) respond.mutate(input, { onSuccess: () => onDone?.() });
        },
      }}
    />
  );
}
