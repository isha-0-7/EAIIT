"use client";

import { Check, MessageSquare, Undo2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { TextareaField } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";
import { Notice } from "@/components/feedback/notice";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import { TEXT_LIMITS } from "@/lib/constants/limits";
import type { CourseDetail } from "@/lib/validations/course";

import { useReviewCourse, type Decision } from "../data/mutations";

const DONE: Record<Decision, string> = {
  approve: "Course approved",
  send_back: "Sent back to the author",
  comment: "Comment added",
};

export function DecisionPanel({ course }: { course: CourseDetail }) {
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string>();
  const review = useReviewCourse(course.id);

  const decide = async (decision: Decision) => {
    if (decision !== "approve" && !comment.trim()) {
      setError(decision === "comment" ? "Write a comment first" : "Tell the author what to change");
      return;
    }
    try {
      // This panel closes after a decision, so it can't rely on callbacks.
      await review.mutateAsync({ decision, comment });
      setComment("");
      toast.success(DONE[decision]);
    } catch {
      // The panel shows `review.error`.
    }
  };

  return (
    <Panel title="Your review" description={`Version ${course.workingVersion}, by ${course.authorName}`}>
      <div className="space-y-4">
        {review.isError ? <Notice tone="critical">{getErrorMessage(review.error)}</Notice> : null}
        <TextareaField
          label="Comment"
          maxLength={TEXT_LIMITS.notes}
          hint="Required when you send the course back"
          rows={4}
          error={error}
          value={comment}
          onChange={(event) => {
            setComment(event.target.value);
            setError(undefined);
          }}
        />
        <div className="grid gap-2">
          <Button disabled={review.isPending} onClick={() => void decide("approve")}>
            <Check /> Approve
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" disabled={review.isPending} onClick={() => void decide("send_back")}>
              <Undo2 /> Send back
            </Button>
            <Button variant="outline" disabled={review.isPending} onClick={() => void decide("comment")}>
              <MessageSquare /> Comment
            </Button>
          </div>
        </div>
      </div>
    </Panel>
  );
}
