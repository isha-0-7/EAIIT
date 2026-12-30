import { TextField } from "@/components/data-entry/field";
import { RichTextEditor } from "@/editor/rich-text-editor";
import { uploadAsset } from "@/features/courses/api";

import { emptyDoc, newId } from "../../context/new-lesson";
import { EditableList } from "../editable-list";
import type { SettingsProps } from "./activity-settings";

export function BookSettings({ activity, onChange }: SettingsProps<"book">) {
  return (
    <EditableList
      noun="Chapter"
      items={activity.chapters}
      create={() => ({ id: newId(), title: "", doc: emptyDoc() })}
      onChange={(update) => onChange((current) => ({ ...current, chapters: update(current.chapters) }))}
    >
      {(chapter, update, index) => (
        <div className="space-y-5">
          <TextField label="Chapter title" isRequired value={chapter.title} onChange={(event) => update({ title: event.target.value })} />
          <RichTextEditor label={`Text of chapter ${index + 1}`} isCompact initialDoc={chapter.doc} onChange={(doc) => update({ doc })} onUpload={uploadAsset} />
        </div>
      )}
    </EditableList>
  );
}
