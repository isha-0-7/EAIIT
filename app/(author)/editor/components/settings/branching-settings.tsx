"use client";

import { Plus, X } from "lucide-react";

import { TextField } from "@/components/data-entry/field";
import { TextInput } from "@/components/data-entry/text-input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RichTextEditor } from "@/editor/rich-text-editor";
import { uploadAsset } from "@/features/courses/api";
import { END } from "@/lib/utils/branching";
import type { ActivityOf } from "@/lib/validations/activities";

import { emptyDoc, newId } from "../../context/new-lesson";
import { EditableList } from "../editable-list";
import type { SettingsProps } from "./activity-settings";

type Page = ActivityOf<"lesson">["pages"][number];
type Choice = Page["choices"][number];

export function BranchingSettings({ activity, onChange }: SettingsProps<"lesson">) {
  const { pages } = activity;
  const targets = [...pages.map((page, i) => ({ value: page.id, label: `Page ${i + 1}${page.title ? `: ${page.title}` : ""}` })), { value: END, label: "End of the lesson" }];

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Learners start on page 1. Each choice is a button that opens another page, or ends the lesson.</p>
      <EditableList
        noun="Page"
        items={pages}
        create={() => ({ id: newId(), title: "", doc: emptyDoc(), choices: [] })}
        onChange={(update) =>
          onChange((current) => {
            const next = update(current.pages);
            const ids = new Set([END, ...next.map((page) => page.id)]);
            // A choice can't keep pointing at a page that was deleted.
            return { ...current, pages: next.map((page) => ({ ...page, choices: page.choices.map((choice) => (ids.has(choice.target) ? choice : { ...choice, target: END })) })) };
          })
        }
      >
        {(page, update, index) => (
          <div className="space-y-5">
            <TextField label="Page title" value={page.title} onChange={(event) => update({ title: event.target.value })} />
            <RichTextEditor label={`Text of page ${index + 1}`} isCompact initialDoc={page.doc} onChange={(doc) => update({ doc })} onUpload={uploadAsset} />
            <Choices choices={page.choices} targets={targets} onChange={(choices) => update({ choices })} />
          </div>
        )}
      </EditableList>
    </div>
  );
}

interface ChoicesProps {
  choices: readonly Choice[];
  targets: { value: string; label: string }[];
  onChange: (choices: Choice[]) => void;
}

function Choices({ choices, targets, onChange }: ChoicesProps) {
  const patch = (id: string, values: Partial<Choice>) => onChange(choices.map((choice) => (choice.id === id ? { ...choice, ...values } : choice)));

  return (
    <fieldset className="space-y-3">
      <legend className="mb-1.5 text-sm font-semibold">Choices</legend>
      {choices.map((choice, i) => (
        <div key={choice.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:grid-cols-[minmax(0,1fr)_14rem_auto]">
          <TextInput aria-label={`Choice ${i + 1}`} placeholder={`Choice ${i + 1}`} value={choice.text} onChange={(event) => patch(choice.id, { text: event.target.value })} />
          <Select items={targets} value={choice.target} onValueChange={(target) => target && patch(choice.id, { target })}>
            <SelectTrigger aria-label={`Choice ${i + 1} opens`} className="order-last col-span-2 w-full min-w-0 sm:order-none sm:col-span-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {targets.map((target) => (
                <SelectItem key={target.value} value={target.value}>
                  {target.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="ghost" size="icon" aria-label={`Remove choice ${i + 1}`} onClick={() => onChange(choices.filter((item) => item.id !== choice.id))}>
            <X />
          </Button>
        </div>
      ))}
      <Button variant="ghost" size="sm" className="text-primary-ink" onClick={() => onChange([...choices, { id: newId(), text: "", target: END }])}>
        <Plus /> Add choice
      </Button>
    </fieldset>
  );
}
