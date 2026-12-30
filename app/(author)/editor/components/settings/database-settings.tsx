import { NumberField, SelectField, SwitchField, TextField } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";
import { databaseFieldSchema, type DatabaseField } from "@/lib/validations/activities";

import { newId } from "../../context/new-lesson";
import { EditableList } from "../editable-list";
import type { SettingsProps } from "./activity-settings";

const KINDS = [
  { value: "text", label: "Short text" },
  { value: "long", label: "Long text" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
  { value: "link", label: "Web address" },
];

export function DatabaseSettings({ activity, onChange }: SettingsProps<"database">) {
  return (
    <div className="space-y-5">
      <Panel>
        <NumberField label="Entries needed from each learner" min={1} max={20} value={activity.minEntries} onChange={(minEntries) => onChange((current) => ({ ...current, minEntries }))} />
      </Panel>
      <EditableList
        noun="Field"
        items={activity.fields}
        create={(): DatabaseField => ({ id: newId(), label: "", kind: "text", isRequired: true })}
        onChange={(update) => onChange((current) => ({ ...current, fields: update(current.fields) }))}
      >
        {(field, update) => (
          <div className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField label="Field name" isRequired value={field.label} onChange={(event) => update({ label: event.target.value })} />
              <SelectField label="Type of field" options={KINDS} value={field.kind} onChange={(value) => update({ kind: databaseFieldSchema.shape.kind.parse(value) })} />
            </div>
            <SwitchField label="Required" checked={field.isRequired} onChange={(isRequired) => update({ isRequired })} />
          </div>
        )}
      </EditableList>
    </div>
  );
}
