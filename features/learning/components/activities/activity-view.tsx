"use client";

import { Notice } from "@/components/feedback/notice";
import { RichContent } from "@/editor/blocks/rich-content";
import { isDocEmpty } from "@/lib/utils/rich-doc";
import type { LearnerLesson } from "@/lib/validations/learning";

import { AssignmentActivity } from "./assignment-activity";
import { BookActivity } from "./book-activity";
import { BranchingActivity } from "./branching-activity";
import { ChoiceActivity } from "./choice-activity";
import { DatabaseActivity } from "./database-activity";
import { FeedbackActivity } from "./feedback-activity";
import { ForumActivity } from "./forum-activity";
import { GlossaryActivity } from "./glossary-activity";
import { QuizActivity } from "./quiz-activity";
import { FileActivity, FolderActivity, UrlActivity } from "./resource-activities";
import type { ActivitySession } from "./types";

interface ActivityViewProps {
  lesson: Pick<LearnerLesson, "doc" | "activity">;
  session: ActivitySession;
  /** Called when a learner reaches the last chapter of a book. */
  onReadToEnd?: () => void;
}

const TAKES_ANSWERS = ["assignment", "choice", "database", "feedback", "forum", "glossary", "quiz"];

/** The instructions, followed by whatever the learner does here. */
export function ActivityView({ lesson, session, onReadToEnd }: ActivityViewProps) {
  const { doc, activity } = lesson;

  return (
    <div className="space-y-6">
      {isDocEmpty(doc) ? null : <RichContent doc={doc} />}
      {session.isPreview && TAKES_ANSWERS.includes(activity.type) ? <Notice>This is a preview, so you can&apos;t send answers.</Notice> : null}
      <ActivityBody activity={activity} session={session} onReadToEnd={onReadToEnd} />
      {session.error ? <Notice tone="critical">{session.error}</Notice> : null}
    </div>
  );
}

interface ActivityBodyProps {
  activity: LearnerLesson["activity"];
  session: ActivitySession;
  onReadToEnd: (() => void) | undefined;
}

function ActivityBody({ activity, session, onReadToEnd }: ActivityBodyProps) {
  switch (activity.type) {
    case "page":
    case "text":
      return null;
    case "book":
      return <BookActivity activity={activity} onReadToEnd={onReadToEnd} />;
    case "file":
      return <FileActivity activity={activity} />;
    case "folder":
      return <FolderActivity activity={activity} />;
    case "url":
      return <UrlActivity activity={activity} />;
    case "lesson":
      return <BranchingActivity activity={activity} session={session} />;
    case "assignment":
      return <AssignmentActivity activity={activity} session={session} />;
    case "quiz":
      return <QuizActivity activity={activity} session={session} />;
    case "choice":
      return <ChoiceActivity activity={activity} session={session} />;
    case "feedback":
      return <FeedbackActivity activity={activity} session={session} />;
    case "forum":
      return <ForumActivity session={session} />;
    case "glossary":
      return <GlossaryActivity activity={activity} session={session} />;
    case "database":
      return <DatabaseActivity activity={activity} session={session} />;
  }
}
