"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import {
  ArrowDown,
  ArrowUp,
  Bold,
  Italic,
  Link2,
  List,
  ListOrdered,
  Plus,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

import { moveBlock } from "../plugins/move-block";
import { BLOCK_OPTIONS, type BlockId } from "../utils/block-options";
import { toSafeHref } from "../utils/embed-url";
import { LinkDrawer } from "./link-drawer";

interface EditorToolbarProps {
  editor: Editor;
  isUploading: boolean;
  onInsert: (id: BlockId) => void;
}

interface Tool {
  label: string;
  icon: LucideIcon;
  run: () => void;
  isOn?: boolean;
  isDisabled?: boolean;
}

export function EditorToolbar({ editor, isUploading, onInsert }: EditorToolbarProps) {
  const [isLinking, setIsLinking] = useState(false);
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      underline: current.isActive("underline"),
      strike: current.isActive("strike"),
      link: current.isActive("link"),
      bullets: current.isActive("bulletList"),
      numbers: current.isActive("orderedList"),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
      hasSelection: !current.state.selection.empty,
      href: String(current.getAttributes("link").href ?? ""),
    }),
  });
  const run = () => editor.chain().focus();

  const groups: Tool[][] = [
    [
      { label: "Bold", icon: Bold, isOn: state.bold, run: () => run().toggleBold().run() },
      { label: "Italic", icon: Italic, isOn: state.italic, run: () => run().toggleItalic().run() },
      { label: "Underline", icon: Underline, isOn: state.underline, run: () => run().toggleUnderline().run() },
      { label: "Strikethrough", icon: Strikethrough, isOn: state.strike, run: () => run().toggleStrike().run() },
      { label: "Link", icon: Link2, isOn: state.link, isDisabled: !state.link && !state.hasSelection, run: () => setIsLinking(true) },
    ],
    [
      { label: "Bulleted list", icon: List, isOn: state.bullets, run: () => run().toggleBulletList().run() },
      { label: "Numbered list", icon: ListOrdered, isOn: state.numbers, run: () => run().toggleOrderedList().run() },
    ],
    [
      { label: "Move block up", icon: ArrowUp, run: () => moveBlock(editor, -1) },
      { label: "Move block down", icon: ArrowDown, run: () => moveBlock(editor, 1) },
    ],
    [
      { label: "Undo", icon: Undo2, isDisabled: !state.canUndo, run: () => run().undo().run() },
      { label: "Redo", icon: Redo2, isDisabled: !state.canRedo, run: () => run().redo().run() },
    ],
  ];

  return (
    <div role="toolbar" aria-label="Formatting" className="flex items-center gap-1 overflow-x-auto scrollbar-none p-1.5">
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button type="button" variant="secondary" size="sm" disabled={isUploading} />}>
          <Plus /> {isUploading ? "Uploading…" : "Insert"}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="max-h-96 w-60">
          {BLOCK_OPTIONS.map(({ id, label, icon: Icon }) => (
            <DropdownMenuItem key={id} className="py-2" onClick={() => onInsert(id)}>
              <Icon /> {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {groups.map((tools, i) => (
        <div key={i} className="flex shrink-0 items-center gap-0.5 border-l pl-1">
          {tools.map(({ label, icon: Icon, run: onClick, isOn, isDisabled }) => (
            <Button
              key={label}
              type="button"
              variant="ghost"
              size="icon-sm"
              title={label}
              aria-label={label}
              aria-pressed={isOn}
              disabled={isDisabled ?? false}
              onClick={onClick}
              className={cn(isOn && "bg-primary-soft text-primary-ink")}
            >
              <Icon />
            </Button>
          ))}
        </div>
      ))}
      {isLinking ? (
        <LinkDrawer
          title={state.link ? "Edit link" : "Add a link"}
          label="Web address"
          hint="Opens in a new tab"
          submitLabel="Save link"
          initialValue={state.href}
          onClose={() => setIsLinking(false)}
          onRemove={state.link ? () => run().extendMarkRange("link").unsetLink().run() : undefined}
          onSubmit={(value) => {
            const href = toSafeHref(value);
            if (!href) return "Enter a full address, starting with https://";
            run().extendMarkRange("link").setLink({ href }).run();
            return null;
          }}
        />
      ) : null}
    </div>
  );
}
