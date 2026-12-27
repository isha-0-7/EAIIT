"use client";

import { RichTextEditor } from "@/editor/rich-text-editor";
import { ACTIVITY_TYPES } from "@/features/courses/activity-types";
import { ActivityIcon } from "@/features/courses/components/activity-icon";
import { uploadAsset } from "@/features/courses/api";
import type { ActivityType } from "@/lib/validations/activities";
import type { Lesson } from "@/lib/validations/course";

import { useDraft } from "../context/draft-context";
import { ActivitySettings } from "./settings/activity-settings";

/** Activities where the text is the main part, not only instructions. */
const TEXT_HEADINGS: Partial<Record<ActivityType, string>> = {
  forum: "What to discuss",
  assignment: "The task",
};

/** Edits one activity: its settings, and the text that learners read first. */
export function ActivityEditor({ lesson }: { lesson: Lesson }) {
  const { dispatch } = useDraft();
  const { type } = lesson.activity;
  const { label, description } = ACTIVITY_TYPES[type];
  const isText = type === "page" || type === "text";
  const heading = TEXT_HEADINGS[type];

  const text = (
    <section className="space-y-2">
      {isText ? null : <h3 className="text-sm font-semibold">{heading ?? "Instructions (optional)"}</h3>}
      <RichTextEditor
        label={isText ? `Content of ${lesson.title}` : `${heading ?? "Instructions"} for ${lesson.title}`}
        isCompact={!isText}
        initialDoc={lesson.doc}
        onChange={(doc) => dispatch({ type: "lesson.update", lessonId: lesson.id, patch: { doc } })}
        onUpload={uploadAsset}
      />
    </section>
  );

  return (
    <div className="space-y-5">
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <ActivityIcon type={type} className="text-primary-ink" />
        <span>
          <span className="font-semibold text-foreground">{label}.</span> {description}.
        </span>
      </p>
      {isText || heading ? text : null}
      <ActivitySettings
        activity={lesson.activity}
        onChange={(update) => dispatch({ type: "lesson.activity", lessonId: lesson.id, update })}
      />
      {isText || heading ? null : text}
    </div>
  );
}
