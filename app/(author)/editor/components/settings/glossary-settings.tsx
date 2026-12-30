import { SwitchField, TextareaField, TextField } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";

import { newId } from "../../context/new-lesson";
import { EditableList } from "../editable-list";
import type { SettingsProps } from "./activity-settings";

export function GlossarySettings({ activity, onChange }: SettingsProps<"glossary">) {
  return (
    <div className="space-y-5">
      <Panel>
        <SwitchField label="Learners can add terms" checked={activity.allowLearnerEntries} onChange={(allowLearnerEntries) => onChange((current) => ({ ...current, allowLearnerEntries }))} />
      </Panel>
      <EditableList
        noun="Term"
        items={activity.entries}
        create={() => ({ id: newId(), term: "", definition: "" })}
        onChange={(update) => onChange((current) => ({ ...current, entries: update(current.entries) }))}
      >
        {(entry, update) => (
          <div className="space-y-5">
            <TextField label="Term" isRequired value={entry.term} onChange={(event) => update({ term: event.target.value })} />
            <TextareaField label="Definition" isRequired rows={2} value={entry.definition} onChange={(event) => update({ definition: event.target.value })} />
          </div>
        )}
      </EditableList>
    </div>
  );
}
