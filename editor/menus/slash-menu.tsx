"use client";

import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

import { getSlashMatch } from "../plugins/slash-command";
import { BLOCK_OPTIONS, type BlockId } from "../utils/block-options";

const MENU_HEIGHT = 320;
const MENU_WIDTH = 288;

/** Opens when someone types `/` on an empty line. */
export function SlashMenu({ editor, onInsert }: { editor: Editor; onInsert: (id: BlockId) => void }) {
  const [active, setActive] = useState(0);
  const [dismissed, setDismissed] = useState<number | null>(null);
  const match = useEditorState({ editor, selector: ({ editor: current }) => (current.isFocused ? getSlashMatch(current) : null) });

  const isDismissed = dismissed === match?.from;
  const text = match?.query;
  const options = useMemo(
    () =>
      text === undefined || isDismissed
        ? []
        : BLOCK_OPTIONS.filter((option) => option.label.toLowerCase().includes(text)),
    [text, isDismissed],
  );
  const selected = Math.min(active, options.length - 1);
  const isOpen = options.length > 0;

  useEffect(() => {
    if (!isOpen || !match) return;
    const choose = (id: BlockId) => {
      editor.chain().focus().deleteRange({ from: match.from, to: match.to }).run();
      setActive(0);
      onInsert(id);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown") setActive((selected + 1) % options.length);
      else if (event.key === "ArrowUp") setActive((selected - 1 + options.length) % options.length);
      else if (event.key === "Escape") setDismissed(match.from);
      else if (event.key === "Enter" || event.key === "Tab") {
        const option = options[selected];
        if (option) choose(option.id);
      } else return;
      event.preventDefault();
      event.stopPropagation();
    };
    // Capture phase, so the menu gets the key before the editor does.
    const { dom } = editor.view;
    dom.addEventListener("keydown", onKeyDown, true);

    return () => dom.removeEventListener("keydown", onKeyDown, true);
  }, [editor, isOpen, match, onInsert, options, selected]);

  if (!isOpen || !match) return null;

  const { left, bottom, top } = editor.view.coordsAtPos(match.from);
  const opensUp = bottom + MENU_HEIGHT > window.innerHeight && top > MENU_HEIGHT;

  // In the body, because a frosted parent would change what `fixed` refers to.
  return createPortal(
    <div
      role="listbox"
      aria-label="Insert a block"
      className="fixed z-50 overflow-y-auto rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-2xl backdrop-blur-2xl"
      style={{
        width: MENU_WIDTH,
        maxHeight: MENU_HEIGHT,
        left: Math.max(8, Math.min(left, window.innerWidth - MENU_WIDTH - 8)),
        ...(opensUp ? { bottom: window.innerHeight - top + 6 } : { top: bottom + 6 }),
      }}
    >
      {options.map(({ id, label, hint, icon: Icon }, i) => (
        <button
          key={id}
          type="button"
          role="option"
          aria-selected={i === selected}
          ref={(element) => {
            if (i === selected) element?.scrollIntoView({ block: "nearest" });
          }}
          // Keeps focus in the editor.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            editor.chain().focus().deleteRange({ from: match.from, to: match.to }).run();
            setActive(0);
            onInsert(id);
          }}
          className={cn("flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm", i === selected ? "bg-accent" : "hover:bg-accent/60")}
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-lg border bg-card">
            <Icon aria-hidden className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block font-semibold">{label}</span>
            <span className="block truncate text-xs text-muted-foreground">{hint}</span>
          </span>
        </button>
      ))}
    </div>,
    document.body,
  );
}
