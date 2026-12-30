"use client";

import { FilePlus2 } from "lucide-react";

import { NumberField, TextField } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { useUrlState } from "@/lib/utils/use-url-state";

import { useDraft } from "../context/draft-context";
import { ActivityEditor } from "./activity-editor";
import { Outline } from "./outline";

export function ContentTab() {
  const { content, dispatch } = useDraft();
  const { get, set } = useUrlState();
  const lessons = content.modules.flatMap((module) => module.lessons);
  const lesson = lessons.find((item) => item.id === get("lesson")) ?? lessons[0];

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <Outline selectedId={lesson?.id ?? ""} onSelect={(id) => set({ lesson: id })} />
      {lesson ? (
        <div className="min-w-0 space-y-4">
          <div className="grid grid-cols-[minmax(0,1fr)_6.5rem] gap-3">
            <TextField
              label="Activity title"
              isRequired
              error={lesson.title.trim() ? undefined : "Enter a title"}
              value={lesson.title}
              onChange={(event) => dispatch({ type: "lesson.update", lessonId: lesson.id, patch: { title: event.target.value } })}
            />
            <NumberField label="Minutes" min={1} max={240} value={lesson.minutes} onChange={(minutes) => dispatch({ type: "lesson.update", lessonId: lesson.id, patch: { minutes } })} />
          </div>
          <ActivityEditor key={lesson.id} lesson={lesson} />
        </div>
      ) : (
        <Panel>
          <EmptyState icon={FilePlus2} title="No activities yet" description="Add an activity in the outline to start." />
        </Panel>
      )}
    </div>
  );
}
