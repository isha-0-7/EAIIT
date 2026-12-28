"use client";

import { ArrowLeft, ArrowRight, Check, ListChecks } from "lucide-react";
import Link from "next/link";
import { useEffect, useEffectEvent, useState } from "react";

import { Panel } from "@/components/design-system/panel";
import { StatusBadge } from "@/components/design-system/status-badge";
import { Notice } from "@/components/feedback/notice";
import { Button, buttonVariants } from "@/components/ui/button";
import { ACTIVITY_TYPES } from "@/features/courses/activity-types";
import { RichContent } from "@/editor/blocks/rich-content";
import { getErrorMessage } from "@/lib/api/types";
import { formatMinutes } from "@/lib/utils/format";
import { isCompletedByHand } from "@/lib/validations/activities";
import type { LearnerLesson } from "@/lib/validations/learning";

import type { useSaveProgress } from "../data/queries";
import { ConnectedActivity } from "./connected-activity";
import { useReadingPosition } from "./use-reading-position";

interface LessonPaneProps {
  lesson: LearnerLesson;
  assignmentId: string;
  isCompleted: boolean;
  isLast: boolean;
  /** True once nothing is left to do before the final quiz. */
  isCourseDone: boolean;
  startPosition: number;
  save: ReturnType<typeof useSaveProgress>;
  onPrevious: () => void;
  onNext: () => void;
  /** Opens the first activity that isn't complete. */
  onUnfinished: () => void;
}

export function LessonPane({ lesson, assignmentId, isCompleted, isLast, isCourseDone, startPosition, save, onPrevious, onNext, onUnfinished }: LessonPaneProps) {
  const quizHref = `/quiz?assignment=${assignmentId}`;

  const { activity } = lesson;
  const { label, icon: Icon } = ACTIVITY_TYPES[activity.type];
  const isByHand = isCompletedByHand(activity.type);
  // A book has to be opened up to its last chapter.
  const [isRead, setIsRead] = useState(activity.type !== "book" || activity.chapters.length < 2);

  const saveOpened = useEffectEvent(() => save.mutate({ lessonId: lesson.id, position: startPosition, completed: activity.type === "text" }));
  // Opening a lesson makes it the place to resume from.
  useEffect(() => saveOpened(), []);
  useReadingPosition(startPosition, (position) => save.mutate({ lessonId: lesson.id, position, completed: false }));

  const complete = async () => {
    try {
      await save.mutateAsync({ lessonId: lesson.id, position: 1, completed: true });
      if (!isLast) onNext();
    } catch {
      // The footer shows the error.
    }
  };

  return (
    <Panel flush className="lg:min-h-(--player-height) lg:[&>div]:min-h-[inherit] [&>div]:flex [&>div]:flex-col [&>div]:pt-0">
      <article className="w-full flex-1 px-5 py-6 sm:px-8 sm:py-8 xl:px-10">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{lesson.title}</h2>
        <div className="mt-2 mb-7 flex items-center gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Icon aria-hidden className="size-4 text-primary-ink" /> {label}, {formatMinutes(lesson.minutes)}
          </span>
          {isCompleted ? <StatusBadge tone="success" icon={Check}>Complete</StatusBadge> : null}
        </div>
        {activity.type === "page" || activity.type === "text" ? (
          <RichContent doc={lesson.doc} />
        ) : (
          <ConnectedActivity lesson={lesson} assignmentId={assignmentId} onReadToEnd={() => setIsRead(true)} />
        )}
      </article>
      <footer className="space-y-3 border-t px-5 py-4 sm:px-8">
        {save.isError ? <Notice tone="critical">{getErrorMessage(save.error)}</Notice> : null}
        {isRead || isCompleted ? null : <p className="text-right text-sm text-muted-foreground">Read to the last chapter to complete this book.</p>}
        <div className="flex items-center justify-between gap-3">
          <Button variant="outline" onClick={onPrevious}>
            <ArrowLeft /> <span className="max-[25rem]:sr-only">Previous</span>
          </Button>
          {isByHand && !isCompleted ? (
            <Button disabled={!isRead || (save.isPending && save.variables.completed)} onClick={() => void complete()}>
              <Check /> {isLast ? "Complete" : "Complete and continue"}
            </Button>
          ) : !isLast ? (
            <Button variant={isCompleted ? "default" : "outline"} onClick={onNext}>
              {isCompleted ? "Next" : "Skip for now"} <ArrowRight />
            </Button>
          ) : isCourseDone ? (
            <Link href={quizHref} className={buttonVariants()}>
              <ListChecks /> Go to the quiz
            </Link>
          ) : isCompleted ? (
            <Button onClick={onUnfinished}>
              Go to what&apos;s left <ArrowRight />
            </Button>
          ) : null}
        </div>
      </footer>
    </Panel>
  );
}
