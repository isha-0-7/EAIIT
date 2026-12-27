import type { Editor } from "@tiptap/react";
import { NodeSelection, TextSelection } from "@tiptap/pm/state";

/** Swaps the block that holds the cursor with the one above or below it. */
export function moveBlock(editor: Editor, direction: -1 | 1): boolean {
  const { state, view } = editor;
  const { doc, selection } = state;
  const index = selection.$from.index(0);
  const target = index + direction;
  if (target < 0 || target >= doc.childCount) return false;

  const upper = Math.min(index, target);
  const first = doc.child(upper);
  const second = doc.child(upper + 1);
  let start = 0;
  for (let i = 0; i < upper; i += 1) start += doc.child(i).nodeSize;

  const tr = state.tr.replaceWith(start, start + first.nodeSize + second.nodeSize, [second, first]);
  const shift = direction === -1 ? -first.nodeSize : second.nodeSize;
  tr.setSelection(
    selection instanceof NodeSelection
      ? NodeSelection.create(tr.doc, selection.from + shift)
      : TextSelection.create(tr.doc, selection.anchor + shift, selection.head + shift),
  );
  view.dispatch(tr.scrollIntoView());
  view.focus();

  return true;
}
