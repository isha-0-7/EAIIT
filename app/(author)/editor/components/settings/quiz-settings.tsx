import { NumberField, TextareaField } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";

import { newQuestion } from "../../context/new-lesson";
import { EditableList } from "../editable-list";
import { QuestionEditor } from "../question-editor";
import type { SettingsProps } from "./activity-settings";

export function QuizSettings({ activity, onChange }: SettingsProps<"quiz">) {
  const patch = (values: Partial<typeof activity>) => onChange((current) => ({ ...current, ...values }));

  return (
    <div className="space-y-5">
      <Panel title="Quiz settings">
        <div className="space-y-5">
          <TextareaField label="Introduction" rows={2} value={activity.instructions} onChange={(event) => patch({ instructions: event.target.value })} />
          <div className="grid gap-5 sm:grid-cols-2">
            <NumberField label="Pass mark (%)" min={1} max={100} value={activity.passMark} onChange={(passMark) => patch({ passMark })} />
            <NumberField label="Attempts allowed" hint="0 means no limit. After the last attempt, learners can continue" min={0} max={20} value={activity.maxAttempts} onChange={(maxAttempts) => patch({ maxAttempts })} />
          </div>
        </div>
      </Panel>
      <EditableList noun="Question" items={activity.questions} create={newQuestion} onChange={(update) => onChange((current) => ({ ...current, questions: update(current.questions) }))}>
        {(question, update) => <QuestionEditor question={question} onChange={update} />}
      </EditableList>
    </div>
  );
}
