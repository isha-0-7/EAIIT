import { NumberField, SwitchField } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";

import type { SettingsProps } from "./activity-settings";

export function AssignmentSettings({ activity, onChange }: SettingsProps<"assignment">) {
  const patch = (values: Partial<typeof activity>) => onChange((current) => ({ ...current, ...values }));

  return (
    <Panel title="Handing in and grading">
      <div className="space-y-5">
        <SwitchField label="Learners can write an answer" checked={activity.allowText} onChange={(allowText) => patch({ allowText })} />
        <SwitchField label="Learners can upload files" checked={activity.allowFiles} onChange={(allowFiles) => patch({ allowFiles })} />
        <div className="grid gap-5 sm:grid-cols-2">
          <NumberField label="Highest number of points" min={1} max={1000} value={activity.maxPoints} onChange={(maxPoints) => patch({ maxPoints, passPoints: Math.min(activity.passPoints, maxPoints) })} />
          <NumberField label="Points needed to pass" min={0} max={activity.maxPoints} value={activity.passPoints} onChange={(passPoints) => patch({ passPoints })} />
        </div>
        <SwitchField
          label="Learners have to pass"
          hint="When this is off, handing in the work is enough to complete the activity"
          checked={activity.requirePass}
          onChange={(requirePass) => patch({ requirePass })}
        />
      </div>
    </Panel>
  );
}
