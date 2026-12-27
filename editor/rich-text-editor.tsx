"use client";

import { EditorContent, useEditor } from "@tiptap/react";

import { Skeleton } from "@/components/ui/skeleton";
import { richDocSchema, type RichDoc } from "@/lib/validations/course";

import { getLessonExtensions } from "./extensions";
import { EditorToolbar } from "./menus/editor-toolbar";
import { SlashMenu } from "./menus/slash-menu";
import { useInsertBlock, type UploadFile } from "./utils/use-insert-block";

interface RichTextEditorProps {
  label: string;
  /** Starting content. Give the component a new `key` to load another document. */
  initialDoc: RichDoc;
  onChange: (doc: RichDoc) => void;
  onUpload: UploadFile;
  /** Starts smaller, for short texts next to other fields. */
  isCompact?: boolean;
}

export function RichTextEditor({ label, initialDoc, onChange, onUpload, isCompact = false }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: getLessonExtensions("Write here, or type / to insert a block"),
    content: initialDoc,
    // The page is rendered on the server first, where there is no DOM.
    immediatelyRender: false,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
        class: isCompact ? "prose-lesson is-compact px-4 py-4" : "prose-lesson px-4 py-5 sm:px-8 sm:py-7",
      },
    },
    onUpdate: ({ editor: current }) => onChange(richDocSchema.parse(current.getJSON())),
  });
  const { insert, elements, isUploading } = useInsertBlock(editor, onUpload);

  if (!editor) return <Skeleton className="h-96 rounded-2xl" />;

  return (
    <div className="surface rounded-2xl focus-within:border-ring">
      <div className="sticky top-0 z-20 rounded-t-2xl border-b bg-popover">
        <EditorToolbar editor={editor} isUploading={isUploading} onInsert={insert} />
      </div>
      <EditorContent editor={editor} />
      <SlashMenu editor={editor} onInsert={insert} />
      {elements}
    </div>
  );
}
