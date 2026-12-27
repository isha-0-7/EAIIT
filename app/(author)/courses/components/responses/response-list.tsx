"use client";

import { useState } from "react";
import { toast } from "sonner";

import { UserCell } from "@/components/data-display/user-avatar";
import { StatusBadge } from "@/components/design-system/status-badge";
import { VoteResults } from "@/features/learning/components/activities/choice-activity";
import { DatabaseEntries } from "@/features/learning/components/activities/database-entries";
import { ForumTopics } from "@/features/learning/components/activities/forum-topics";
import { Submission } from "@/features/learning/components/activities/submission";
import { getErrorMessage } from "@/lib/api/types";
import { formatRelative, plural } from "@/lib/utils/format";
import type { Activity } from "@/lib/validations/activities";
import type { ActivityResponse } from "@/lib/validations/activity-responses";

import { useReply } from "../../data/queries";
import { FeedbackResults } from "./feedback-results";
import { GradeForm } from "./grade-form";

interface ResponseListProps {
  courseId: string;
  activity: Activity;
  responses: readonly ActivityResponse[];
}

export function ResponseList({ courseId, activity, responses }: ResponseListProps) {
  switch (activity.type) {
    case "forum":
      return <Discussion courseId={courseId} responses={responses} />;
    case "database":
      return <DatabaseEntries fields={activity.fields} responses={responses} />;
    case "feedback":
      return <FeedbackResults questions={activity.questions} responses={responses} />;
    case "assignment":
      return (
        <ul className="space-y-4">
          {responses.toReversed().map((response) => (
            <li key={response.id}>
              <Submission response={response} maxPoints={activity.maxPoints} showName>
                <GradeForm courseId={courseId} response={response} maxPoints={activity.maxPoints} passPoints={activity.passPoints} />
              </Submission>
            </li>
          ))}
        </ul>
      );
    case "choice":
      return (
        <div className="space-y-6">
          <VoteResults options={activity.options} votes={countVotes(responses)} />
          <People responses={responses} detail={({ data }) => (data.type === "choice" ? activity.options.filter((option) => data.optionIds.includes(option.id)).map((option) => option.text).join(", ") : null)} />
        </div>
      );
    default:
      return <People responses={responses} detail={(response) => describe(response)} />;
  }
}

function countVotes(responses: readonly ActivityResponse[]): Record<string, number> {
  const votes: Record<string, number> = {};
  for (const { data } of responses) {
    if (data.type === "choice") for (const id of data.optionIds) votes[id] = (votes[id] ?? 0) + 1;
  }

  return votes;
}

function describe({ data }: ActivityResponse): React.ReactNode {
  if (data.type === "quiz") return <StatusBadge tone={data.passed ? "success" : "warning"}>{data.score}%</StatusBadge>;
  if (data.type === "lesson") return `Finished in ${plural(data.path.length, "step")}`;
  if (data.type === "glossary") return `${data.term}: ${data.definition}`;

  return null;
}

function People({ responses, detail }: { responses: readonly ActivityResponse[]; detail: (response: ActivityResponse) => React.ReactNode }) {
  return (
    <ul className="divide-y rounded-xl border">
      {responses.toReversed().map((response) => (
        <li key={response.id} className="space-y-2 px-4 py-3 text-sm">
          <UserCell name={response.userName} detail={formatRelative(response.at)} />
          <div className="break-words">{detail(response)}</div>
        </li>
      ))}
    </ul>
  );
}

function Discussion({ courseId, responses }: { courseId: string; responses: readonly ActivityResponse[] }) {
  const reply = useReply(courseId);
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());

  return (
    <ForumTopics
      responses={responses}
      isSending={reply.isPending}
      onReply={(topicId, text, onDone) =>
        reply.mutate(
          { topicId, text, idempotencyKey },
          {
            onSuccess: () => {
              setIdempotencyKey(crypto.randomUUID());
              onDone();
            },
            onError: (error) => toast.error(getErrorMessage(error)),
          },
        )
      }
    />
  );
}
