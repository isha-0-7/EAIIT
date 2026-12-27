import type { Editor } from "@tiptap/react";

export interface SlashMatch {
  query: string;
  from: number;
  to: number;
}

/** Finds `/query` when it's the only text in the current paragraph. */
export function getSlashMatch(editor: Editor): SlashMatch | null {
  const { $from, empty } = editor.state.selection;
  if (!empty || !editor.isEditable || $from.parent.type.name !== "paragraph") return null;
  const query = /^\/([\w ]{0,20})$/.exec($from.parent.textContent)?.[1];
  if (query === undefined || $from.parentOffset !== $from.parent.content.size) return null;

  return { query: query.toLowerCase(), from: $from.start(), to: $from.end() };
}
