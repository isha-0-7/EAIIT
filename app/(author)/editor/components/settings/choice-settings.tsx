import { SwitchField, TextField } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";

import type { SettingsProps } from "./activity-settings";
import { OptionsEditor } from "./options-editor";

export function ChoiceSettings({ activity, onChange }: SettingsProps<"choice">) {
  const patch = (values: Partial<typeof activity>) => onChange((current) => ({ ...current, ...values }));

  return (
    <Panel title="The question">
      <div className="space-y-5">
        <TextField label="Question" isRequired value={activity.question} onChange={(event) => patch({ question: event.target.value })} />
        <OptionsEditor options={activity.options} onChange={(options) => patch({ options })} />
        <SwitchField label="Learners can choose several options" checked={activity.allowMultiple} onChange={(allowMultiple) => patch({ allowMultiple })} />
        <SwitchField label="Show the results after voting" hint="Learners see totals, not who voted for what" checked={activity.showResults} onChange={(showResults) => patch({ showResults })} />
      </div>
    </Panel>
  );
}
