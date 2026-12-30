import { SelectField, SwitchField, TextField } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";
import { feedbackQuestionSchema, type FeedbackQuestion } from "@/lib/validations/activities";

import { newId, newOption } from "../../context/new-lesson";
import { EditableList } from "../editable-list";
import type { SettingsProps } from "./activity-settings";
import { OptionsEditor } from "./options-editor";

const KINDS = [
  { value: "rating", label: "Rating from 1 to 5" },
  { value: "choice", label: "Choose one option" },
  { value: "text", label: "Written answer" },
];

export function FeedbackSettings({ activity, onChange }: SettingsProps<"feedback">) {
  return (
    <div className="space-y-5">
      <Panel>
        <SwitchField
          label="Keep answers anonymous"
          hint="The course team sees the answers without names"
          checked={activity.isAnonymous}
          onChange={(isAnonymous) => onChange((current) => ({ ...current, isAnonymous }))}
        />
      </Panel>
      <EditableList
        noun="Question"
        items={activity.questions}
        create={(): FeedbackQuestion => ({ id: newId(), prompt: "", kind: "rating", options: [], isRequired: true })}
        onChange={(update) => onChange((current) => ({ ...current, questions: update(current.questions) }))}
      >
        {(question, update) => (
          <div className="space-y-5">
            <TextField label="Question text" isRequired value={question.prompt} onChange={(event) => update({ prompt: event.target.value })} />
            <SelectField
              label="Type of answer"
              options={KINDS}
              value={question.kind}
              onChange={(value) => {
                const kind = feedbackQuestionSchema.shape.kind.parse(value);
                update({ kind, options: kind === "choice" && !question.options.length ? [newOption(), newOption()] : question.options });
              }}
            />
            {question.kind === "choice" ? <OptionsEditor options={question.options} onChange={(options) => update({ options })} /> : null}
            <SwitchField label="Required" checked={question.isRequired} onChange={(isRequired) => update({ isRequired })} />
          </div>
        )}
      </EditableList>
    </div>
  );
}
