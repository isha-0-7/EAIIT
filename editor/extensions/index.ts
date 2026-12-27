import { Extension } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { moveBlock } from "../plugins/move-block";
import { Placeholder } from "../plugins/placeholder";
import { toSafeHref } from "../utils/embed-url";
import { Callout } from "./callout";
import { mediaExtensions } from "./media";

const MoveBlockKeys = Extension.create({
  name: "moveBlockKeys",
  addKeyboardShortcuts() {
    return {
      "Alt-ArrowUp": () => moveBlock(this.editor, -1),
      "Alt-ArrowDown": () => moveBlock(this.editor, 1),
    };
  },
});

export function getLessonExtensions(placeholder: string) {
  return [
    StarterKit.configure({
      heading: { levels: [2, 3] },
      link: { openOnClick: false, isAllowedUri: (url) => toSafeHref(url) !== null },
    }),
    Callout,
    ...mediaExtensions,
    MoveBlockKeys,
    Placeholder.configure({ text: placeholder }),
  ];
}
